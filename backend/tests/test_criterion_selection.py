import unittest
from datetime import date
from unittest.mock import patch
import test_custom_rubrics as fixtures
from app.core.security import create_admin_jwt
from app.models.criterion import Criterion
from app.models.rubric import Rubric, DEFAULT_RUBRIC_CRITERIA
from app.models.session import Session
from app.models.user import User
from app.models.document import StudentDocument
from app.services.session_repository import SessionRepository
from app.services.criterion_library import STANDARD_CRITERIA
from app.services import nlp_scoring_engine as nlp


class CriterionSelectionTests(unittest.TestCase):
    setUp = fixtures.CustomRubricTests.setUp
    tearDown = fixtures.CustomRubricTests.tearDown
    create_rubric = fixtures.CustomRubricTests.create_rubric
    login = fixtures.CustomRubricTests.login

    def custom(self, name='Methodology Defense', **kwargs):
        return self.client.post('/api/rubrics/criteria/library', headers=self.admin, json={
            'criterion_name': name, 'description': 'Explain and justify the selected methodology.',
            'category': 'Content / Defense Quality', **kwargs})

    def session_request(self, selected, **kwargs):
        return self.client.post('/api/sessions', headers=self.admin, json={
            'title': 'Mixed assessment', 'session_code': 'CUSTOM', 'password': 'password',
            'defense_date': str(date.today()), 'panelist_ids': ['Panelist A', 'Panelist B'],
            'student_names': ['A', 'B'], 'selected_criteria': selected, **kwargs})

    def activate(self, sid):
        with self.factory() as db:
            db.add(StudentDocument(session_id=sid, original_filename='fixture.pdf', file_path='fixture', indexing_status='ready'))
            db.commit()
        self.assertTrue(self.client.get(f'/api/sessions/{sid}/readiness', headers=self.admin).json()['ready'])
        self.assertEqual(self.client.post(f'/api/sessions/{sid}/start', headers=self.admin).status_code, 200)

    def test_library_metadata_custom_persistence_and_owner_scope(self):
        items = self.client.get('/api/rubrics/criteria/library', headers=self.admin).json()
        self.assertEqual(len(items), 10)
        self.assertTrue(all(c['description'] and c['category'] and c['scale_min'] == 1 and c['scale_max'] == 5 for c in items))
        response = self.custom('  Methodology Defense  ')
        self.assertEqual(response.status_code, 201)
        saved = response.json()
        self.assertEqual(saved['criterion_name'], 'Methodology Defense')
        self.assertEqual(saved['scoring_strategy'], 'manual_only')
        self.engine.dispose()
        self.assertIn(saved, self.client.get('/api/rubrics/criteria/library', headers=self.admin).json())
        self.assertEqual(self.custom('methodology defense').status_code, 409)
        with self.factory() as db:
            db.add(User(user_id='other', name='Other', role='session_admin')); db.commit()
        other = {'Authorization': 'Bearer ' + create_admin_jwt('other', 'Other')}
        self.assertNotIn(saved, self.client.get('/api/rubrics/criteria/library', headers=other).json())
        denied = self.client.post('/api/sessions', headers=other, json={
            'title': 'Other owner', 'session_code': 'OTHER', 'password': 'password',
            'defense_date': str(date.today()), 'selected_criteria': [{'criterion_id': saved['criterion_id']}]})
        self.assertEqual(denied.status_code, 422)
        self.assertEqual(self.session_request([{'criterion_id': saved['criterion_id']}]).status_code, 200)

    def test_library_authorization_and_invalid_metadata(self):
        self.assertEqual(self.client.get('/api/rubrics/criteria/library').status_code, 401)
        self.assertEqual(self.client.post('/api/rubrics/criteria/library', json={'criterion_name': 'A'}).status_code, 401)
        for kwargs in ({'criterion_name': ' '}, {'criterion_name': 'x' * 101}, {'description': 'x' * 2001},
                       {'category': 'Unrecognized'}, {'scoring_strategy': 'sentence_count'},
                       {'scoring_strategy': 'super_ai_grader'}, {'descriptors': {'bad': 'bad'}}):
            data = {'criterion_name': 'Valid', **kwargs}
            self.assertEqual(self.client.post('/api/rubrics/criteria/library', headers=self.admin, json=data).status_code, 422)
        rubric = fixtures.rubric_payload(['Research Novelty'])
        rubric['criteria'][0]['scoring_strategy'] = 'sentence_count'
        self.assertEqual(self.client.post('/api/rubrics', headers=self.admin, json=rubric).status_code, 422)
        rubric['criteria'][0]['scoring_strategy'] = 'super_ai_grader'
        self.assertEqual(self.client.post('/api/rubrics', headers=self.admin, json=rubric).status_code, 422)

    def test_empty_duplicate_unknown_and_conflicting_selection_rejected(self):
        for selection in ([], [{'criterion_id': 'missing'}], [{'criterion_id': 'standard-clarity'}] * 2,
                          [{'criterion_id': 'standard-clarity', 'scoring_strategy': 'technical_terms'}]):
            self.assertEqual(self.session_request(selection).status_code, 422)
        self.assertEqual(self.session_request([{'criterion_id': 'standard-clarity'}], rubric_id='default-defense-rubric').status_code, 422)
        custom = self.custom(' clarity ').json()
        self.assertEqual(self.session_request([{'criterion_id': 'standard-clarity'}, {'criterion_id': custom['criterion_id']}]).status_code, 422)
        with self.factory() as db:
            self.assertEqual(db.query(Session).count(), 0)
            self.assertEqual(db.query(Rubric).count(), 0)

    def test_selected_snapshot_scoring_reasoning_consolidation_and_report(self):
        custom = self.custom().json()
        ids = ['standard-clarity', 'standard-responsiveness', 'standard-understanding', 'standard-evidence', custom['criterion_id']]
        names = ['Clarity', 'Responsiveness to Questions', 'Technical Understanding', 'Evidence / Justification', 'Methodology Defense']
        response = self.session_request([{'criterion_id': cid} for cid in ids])
        self.assertEqual(response.status_code, 200, response.text)
        sid = response.json()['session_id']
        self.activate(sid)
        a, b = self.login(0), self.login(1)
        self.assertEqual([c['criterion_name'] for c in a['rubric_config']['criteria']], names)
        self.assertEqual([c['criterion_id'] for c in a['rubric_config']['criteria']], ids)
        self.assertEqual(a['rubric_config']['criteria'][-1]['description'], custom['description'])
        self.assertEqual(self.client.post('/api/rubrics/criteria/library', json={'criterion_name': 'Denied'}, headers={'Authorization': 'Bearer '+a['jwt_token']}).status_code, 403)
        for login in (a, b):
            for student in login['student_list']:
                payload = {'session_id': sid, 'student_id': student['student_id'], 'panelist_id': login['panelist_id'],
                           'scores': [{'criterion': name, 'value': 4 if student['name'] == 'A' else 2, 'reason': student['name'] + ' justification'} for name in names]}
                headers = {'Authorization': 'Bearer ' + login['jwt_token']}
                for invalid in (payload['scores'][:-1], payload['scores'] + [payload['scores'][0]],
                                payload['scores'][:-1] + [{'criterion': 'Accuracy', 'value': 4}],
                                [{**s, 'value': 6} for s in payload['scores']]):
                    self.assertEqual(self.client.post('/api/scores/submit', headers=headers, json={**payload, 'scores': invalid}).status_code, 422)
                self.assertEqual(self.client.post('/api/scores/submit', headers=headers, json=payload).status_code, 200)
        from app.api.routes.reports import build_consolidated_report_summary, _summary_csv_rows
        with self.factory() as db:
            session = db.get(Session, sid)
            self.assertEqual(db.get(Rubric, session.rubric_id).session_id, sid)
            summary = build_consolidated_report_summary(db, session)
            for student in summary.students:
                self.assertEqual([c.criterion_name for c in student.criteria], names)
                for c in student.criteria:
                    self.assertTrue(all(p.reason == student.name + ' justification' for p in c.panelist_scores))
                    self.assertTrue(all(p.final_score == (4 if student.name == 'A' else 2) for p in c.panelist_scores))
            self.assertEqual(list(dict.fromkeys(row['criterion_name'] for row in _summary_csv_rows(summary))), names)
            row = db.get(Criterion, custom['criterion_id']); row.criterion_name = 'Changed library'; db.commit()
            self.assertEqual(SessionRepository(db).get_attached_rubric_config(sid)['criteria'][-1]['criterion_name'], 'Methodology Defense')
        self.engine.dispose()
        self.assertEqual([c['criterion_name'] for c in self.login()['rubric_config']['criteria']], names)
        for method in (self.client.patch, self.client.put):
            self.assertEqual(method('/api/rubrics/' + a['rubric_config']['rubric_id'], headers=self.admin, json={'criteria': []}).status_code, 405)

    def test_preset_subset_does_not_mutate_preset_or_legacy(self):
        preset = self.create_rubric(['Z', 'Y', 'X'])
        selected = [{'rubric_id': preset['rubric_id'], 'criterion_id': 'criterion-2'}, {'criterion_id': 'standard-delivery'}]
        response = self.session_request(selected)
        self.assertEqual(response.status_code, 200)
        sid = response.json()['session_id']
        with self.factory() as db:
            repo = SessionRepository(db)
            self.assertEqual([c['criterion_name'] for c in repo.get_attached_rubric_config(sid)['criteria']], ['X', 'Delivery'])
            self.assertEqual([c['criterion_name'] for c in repo.get_rubric_config(preset['rubric_id'])['criteria']], ['Z', 'Y', 'X'])
            self.assertEqual([c['criterion_name'] for c in repo.resolve_rubric_config(None)['criteria']], ['Clarity', 'Pacing', 'Technical Vocabulary Use', 'Coherence'])
            self.assertNotIn(repo.find_by_id(sid).rubric_id, [r['rubric_id'] for r in repo.get_rubrics()])

    def test_explicit_strategy_registry_never_uses_display_name(self):
        from typing import get_args
        from app.schemas.rubrics import ScoringStrategy
        self.assertEqual(set(get_args(ScoringStrategy)) - {'manual_only'}, set(nlp.SCORING_STRATEGIES))
        text = 'The system uses a database because the architecture supports validation. ' * 5
        for name in ['Clarity', 'clarity', ' CLARITY ', 'Research Novelty']:
            criterion = {'criterion_id': 'clarity', 'criterion_name': name, 'scale_min': 1, 'scale_max': 5}
            for strategy in (None, 'manual_only', 'super_ai_grader', '__import__'):
                with patch.object(nlp, '_get_nlp') as parser:
                    self.assertEqual(nlp.analyzeTranscript(text, [{**criterion, 'scoring_strategy': strategy}]), [])
                    parser.assert_not_called()
        for strategy in nlp.SCORING_STRATEGIES:
            criterion = {**STANDARD_CRITERIA[0], 'criterion_name': 'Label changed', 'scoring_strategy': strategy}
            with patch.dict(nlp.SCORING_STRATEGIES, {strategy: lambda metrics, minimum: 3}):
                suggestion = nlp.analyzeTranscript(text, [criterion])[0]
                self.assertEqual(suggestion.score, 3)
                self.assertEqual(suggestion.criterion_name, 'Label changed')
        defaults = nlp.analyzeTranscript(text, DEFAULT_RUBRIC_CRITERIA)
        self.assertEqual([s.criterion_name for s in defaults], ['Clarity', 'Technical Vocabulary Use', 'Coherence'])
        self.assertEqual(len(nlp.analyzeTranscript('Short.', STANDARD_CRITERIA)), 2)
