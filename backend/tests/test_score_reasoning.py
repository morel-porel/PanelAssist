import csv
import io
import unittest
from unittest.mock import patch
from starlette.websockets import WebSocketDisconnect

import test_custom_rubrics as fixtures
from app.api.routes import consolidation_ws
from app.core.security import create_session_jwt, create_admin_jwt
from app.models.score import PanelistScore
from app.models.session import Session
from app.models.consolidated_score import ConsolidatedScore


class ScoreReasoningTests(unittest.TestCase):
    setUp = fixtures.CustomRubricTests.setUp
    tearDown = fixtures.CustomRubricTests.tearDown
    create_rubric = fixtures.CustomRubricTests.create_rubric
    create_session = fixtures.CustomRubricTests.create_session
    login = fixtures.CustomRubricTests.login

    def prepare(self):
        self.names = ['Technical Depth', 'Evidence Use', 'Q&A Responsiveness']
        self.sid = self.create_session(self.create_rubric(self.names)['rubric_id'])
        self.a, self.b = self.login(0), self.login(1)
        self.students = [s['student_id'] for s in self.a['student_list']]
        self.app.include_router(consolidation_ws.router)

    @staticmethod
    def headers(login):
        return {'Authorization': 'Bearer ' + login['jwt_token']}

    def submit(self, login, student=0, reason='Strong technical justification.'):
        return self.client.post('/api/scores/submit', headers=self.headers(login), json={
            'session_id': self.sid, 'student_id': self.students[student],
            'panelist_id': login['panelist_id'],
            'scores': [{'criterion': name, 'value': 4, 'reason': reason} for name in self.names],
        })

    def summary(self, login=None):
        return self.client.get(f'/api/reports/sessions/{self.sid}/summary',
                               headers=self.headers(login) if login else self.admin)

    def test_persistence_mapping_refresh_and_student_specific_visibility(self):
        self.prepare()
        self.assertEqual(self.submit(self.a, reason='  A reason\nsecond line  ').status_code, 200)
        before = self.summary(self.b).json()
        self.assertFalse(before['students'][0]['details_visible'])
        self.assertEqual(before['students'][0]['criteria'], [])
        self.assertNotIn('A reason', str(before))
        self.assertEqual(self.submit(self.b, reason='B reason').status_code, 200)
        self.engine.dispose()
        reentered = self.login(0)
        result = self.summary(reentered).json()['students']
        self.assertTrue(result[0]['details_visible'])
        self.assertFalse(result[1]['details_visible'])
        self.assertEqual(result[1]['criteria'], [])
        for criterion in result[0]['criteria']:
            self.assertEqual({s['panelist_id']: s['reason'] for s in criterion['panelist_scores']}, {
                self.a['panelist_id']: 'A reason\nsecond line', self.b['panelist_id']: 'B reason',
            })
        self.assertEqual(self.submit(self.a, 1, 'Student B only').status_code, 200)
        with self.factory() as db:
            for score in db.query(ConsolidatedScore).all():
                raw = score.source_score
                self.assertEqual((raw.session_id, raw.student_id, raw.panelist_id, raw.criterion, raw.final_score),
                                 (score.session_id, score.student_id, score.panelist_id, score.criterion, score.final_score))
        self.assertFalse(self.summary(self.b).json()['students'][1]['details_visible'])

    def test_optional_normalization_length_and_plain_text(self):
        self.prepare()
        for value in (None, '', ' \n\t '):
            self.assertEqual(self.submit(self.a, reason=value).status_code, 200)
            self.assertIsNone(self.summary(self.a).json()['students'][0]['criteria'][0]['panelist_scores'][0]['reason'])
        self.assertEqual(self.submit(self.a, reason='x' * 1001).status_code, 422)
        self.assertEqual(self.submit(self.a, reason={'bad': 'shape'}).status_code, 422)
        self.assertEqual(self.submit(self.a, reason='<b>Literal text</b>\n"quoted", punctuation').status_code, 200)
        data = self.summary(self.a).json()
        self.assertIn('<b>Literal text</b>', str(data))

    def test_failed_consolidation_cannot_replace_displayed_reason(self):
        self.prepare()
        self.assertEqual(self.submit(self.a, reason='Original saved reason').status_code, 200)
        with patch('app.api.routes.scores.ScoreConsolidationEngine.consolidate_scores', side_effect=RuntimeError('fault')):
            self.assertEqual(self.submit(self.a, reason='Failed replacement').status_code, 500)
        result = self.summary(self.a).json()
        self.assertIn('Original saved reason', str(result))
        self.assertNotIn('Failed replacement', str(result))
        # A first failed submission must not unlock peers either.
        with patch('app.api.routes.scores.ScoreConsolidationEngine.consolidate_scores', side_effect=RuntimeError('fault')):
            self.assertEqual(self.submit(self.b).status_code, 500)
        self.assertFalse(self.summary(self.b).json()['students'][0]['details_visible'])

    def test_legacy_score_has_no_fabricated_reason(self):
        self.prepare()
        self.submit(self.a)
        with self.factory() as db:
            for row in db.query(ConsolidatedScore).all():
                row.source_score_id = None
            for row in db.query(PanelistScore).all():
                row.reason = None
            db.commit()
        self.assertTrue(self.summary(self.a).json()['students'][0]['details_visible'])
        self.assertTrue(all(s['reason'] is None for c in self.summary(self.a).json()['students'][0]['criteria'] for s in c['panelist_scores']))

    def test_csv_filtering_and_roundtrip(self):
        self.prepare()
        reason = '=1+1\n"quoted", text'
        self.submit(self.a, reason=reason)
        url = f'/api/reports/sessions/{self.sid}/csv'
        blocked = self.client.get(url, headers=self.headers(self.b))
        self.assertEqual(list(csv.DictReader(io.StringIO(blocked.text))), [])
        allowed = self.client.get(url, headers=self.headers(self.a))
        rows = list(csv.DictReader(io.StringIO(allowed.text)))
        own = [r for r in rows if r['panelist_id'] == self.a['panelist_id']]
        self.assertEqual([r['reason'] for r in own], ["'" + reason] * 3)
        self.assertTrue(all(r['student_id'] == self.students[0] for r in rows))

    def test_authentication_cross_session_and_credential_rotation(self):
        self.prepare()
        url = f'/api/reports/sessions/{self.sid}/summary'
        self.assertEqual(self.client.get(url).status_code, 401)
        wrong = create_session_jwt('another-session', self.a['panelist_id'], None, [], credential_version=1)
        self.assertEqual(self.client.get(url, headers={'Authorization': 'Bearer '+wrong}).status_code, 403)
        unrelated = create_session_jwt(self.sid, 'unassigned', None, [], credential_version=1)
        self.assertEqual(self.client.get(url, headers={'Authorization': 'Bearer '+unrelated}).status_code, 403)
        legacy = create_session_jwt(self.sid, self.a['panelist_id'], None, [])
        self.assertEqual(self.client.get(url, headers={'Authorization': 'Bearer '+legacy}).status_code, 401)
        # A's private code cannot claim B, despite their shared session password.
        attack = self.client.post('/api/auth/session-login', json={
            'session_code': 'CUSTOM', 'password': 'password', 'panelist_slot': 1,
            'panelist_key': self.panelist_keys[self.a['panelist_id']],
        })
        self.assertEqual(attack.status_code, 401)
        endpoint = f'/api/sessions/{self.sid}/panelists/{self.a["panelist_id"]}/credential'
        self.assertEqual(self.client.post(endpoint, headers=self.headers(self.b)).status_code, 403)
        self.assertEqual(self.client.post(endpoint, headers={'Authorization': 'Bearer '+create_admin_jwt('other', 'Other')}).status_code, 403)
        issued = self.client.post(endpoint, headers=self.admin)
        self.assertEqual(issued.headers['cache-control'], 'no-store')
        self.assertEqual(self.summary(self.a).status_code, 401)
        # Owner retains oversight without submitting; secrets never appear in a report.
        self.assertTrue(all(s['details_visible'] for s in self.summary().json()['students']))
        self.assertNotIn('credential_hash', self.summary().text)

    def test_websocket_never_broadcasts_peer_assessment_data(self):
        self.prepare()
        with self.client.websocket_connect(f'/ws/consolidation/{self.sid}?token={self.b["jwt_token"]}') as ws:
            self.assertEqual(self.submit(self.a, reason='Private peer reason').status_code, 200)
            event = ws.receive_json()
            self.assertEqual(event, {'type': 'consolidation_changed', 'payload': {
                'session_id': self.sid, 'student_id': self.students[0]}})
            self.assertFalse(self.summary(self.b).json()['students'][0]['details_visible'])
            self.submit(self.b)
            ws.receive_json()
            self.assertIn('Private peer reason', self.summary(self.b).text)

    def test_partial_scores_do_not_unlock_and_legacy_ws_tokens_are_rejected(self):
        self.prepare()
        self.submit(self.a)
        with self.factory() as db:
            row = db.query(ConsolidatedScore).filter_by(panelist_id=self.a['panelist_id']).first()
            db.delete(row)
            db.commit()
        self.assertFalse(self.summary(self.a).json()['students'][0]['details_visible'])
        legacy = create_session_jwt(self.sid, self.a['panelist_id'], None, [])
        with self.assertRaises(WebSocketDisconnect) as failure:
            with self.client.websocket_connect(f'/ws/consolidation/{self.sid}?token={legacy}'):
                pass
        self.assertEqual(failure.exception.code, 1008)

    def test_reason_does_not_bypass_rubric_and_score_validation(self):
        self.prepare()
        valid = [{'criterion': name, 'value': 4, 'reason': 'Human reason'} for name in self.names]
        for bad in (valid[:-1], valid + [valid[0]], valid + [{'criterion': 'Unknown', 'value': 4, 'reason': 'x'}],
                    [{'criterion': self.names[0], 'value': 6, 'reason': 'x'}] + valid[1:]):
            response = self.client.post('/api/scores/submit', headers=self.headers(self.a), json={
                'session_id': self.sid, 'student_id': self.students[0], 'panelist_id': self.a['panelist_id'], 'scores': bad,
            })
            self.assertEqual(response.status_code, 422)

    def test_owner_can_receive_live_notices_without_scoring(self):
        self.prepare()
        token = self.admin['Authorization'].removeprefix('Bearer ')
        with self.client.websocket_connect(f'/ws/consolidation/{self.sid}?token={token}') as ws:
            self.submit(self.a)
            self.assertEqual(ws.receive_json()['type'], 'consolidation_changed')
            self.assertTrue(self.summary().json()['students'][0]['details_visible'])
