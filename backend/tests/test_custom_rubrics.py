import sys
import tempfile
import unittest
from datetime import date
from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api.routes import auth, rubrics, sessions, scores, reports
from app.core.security import create_admin_jwt, hash_password
from app.db.base import Base, get_db
from app.models.document import StudentDocument
from app.models.rubric import Rubric, DEFAULT_RUBRIC_CRITERIA
from app.models.session import Session
from app.models.user import User
from app.services.nlp_scoring_engine import analyzeTranscript
from app.services.session_repository import SessionRepository


NAMES = ['Technical Depth', 'Evidence Use', 'Clarity', 'Q&A Responsiveness']


def rubric_payload(names=NAMES):
    return {
        'name': 'Defense Custom Rubric',
        'criteria': [dict(criterion_id=f'criterion-{i}', criterion_name=name,
                          description=f'Assess {name}') for i, name in enumerate(names)],
    }


class CustomRubricTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.engine = create_engine('sqlite:///' + str(Path(self.temp.name) / 'rubrics.db'),
                                    connect_args={'check_same_thread': False})
        @event.listens_for(self.engine, 'connect')
        def foreign_keys(connection, _):
            connection.execute('PRAGMA foreign_keys=ON')
        Base.metadata.create_all(self.engine)
        self.factory = sessionmaker(bind=self.engine)
        with self.factory() as db:
            db.add(User(user_id='admin', name='Admin', role='session_admin', password_hash=hash_password('password')))
            db.commit()
        self.app = FastAPI()
        for router in (auth.router, rubrics.router, sessions.router, scores.router, reports.router):
            self.app.include_router(router)
        def database():
            with self.factory() as db:
                yield db
        self.app.dependency_overrides[get_db] = database
        self.client = TestClient(self.app)
        self.panelist_keys = {}
        self.admin = {'Authorization': 'Bearer ' + create_admin_jwt('admin', 'Admin')}

    def tearDown(self):
        self.client.close()
        self.engine.dispose()
        self.temp.cleanup()

    def create_rubric(self, names=NAMES):
        response = self.client.post('/api/rubrics', json=rubric_payload(names), headers=self.admin)
        self.assertEqual(response.status_code, 201, response.text)
        return response.json()

    def create_session(self, rubric_id, expected_rubric_id="same"):
        response = self.client.post('/api/sessions', headers=self.admin, json={
            'title': 'Custom defense', 'session_code': 'CUSTOM', 'password': 'password',
            'defense_date': str(date.today()), 'rubric_id': rubric_id,
            'panelist_ids': ['Panelist One', 'Panelist Two'], 'student_names': ['A', 'B'],
        })
        self.assertEqual(response.status_code, 200, response.text)
        session_id = response.json()['session_id']
        with self.factory() as db:
            self.assertEqual(db.get(Session, session_id).rubric_id, rubric_id if expected_rubric_id == "same" else expected_rubric_id)
            db.add(StudentDocument(session_id=session_id, original_filename='defense.pdf',
                                   file_path='test-only', indexing_status='ready'))
            db.commit()
        readiness = self.client.get(f'/api/sessions/{session_id}/readiness', headers=self.admin)
        self.assertTrue(readiness.json()['checks']['rubric_valid'])
        started = self.client.post(f'/api/sessions/{session_id}/start', headers=self.admin)
        self.assertEqual(started.status_code, 200, started.text)
        return session_id

    def login(self, slot=0):
        with self.factory() as db:
            repo = SessionRepository(db)
            session = repo.find_by_code('CUSTOM')
            sid = session.session_id
            pid = repo.get_ordered_panelist_ids(sid)[slot]
        if pid not in self.panelist_keys:
            issued = self.client.post(f'/api/sessions/{sid}/panelists/{pid}/credential', headers=self.admin)
            self.assertEqual(issued.status_code, 200, issued.text)
            self.panelist_keys[pid] = issued.json()['access_code']
        response = self.client.post('/api/auth/session-login', json={
            'session_code': 'CUSTOM', 'password': 'password', 'panelist_slot': slot,
            'panelist_key': self.panelist_keys[pid],
        })
        self.assertEqual(response.status_code, 200, response.text)
        return response.json()

    def test_persistence_order_and_retrieval_after_connection_restart(self):
        for names in (NAMES, ['A', 'B', 'C'], ['Z', 'A', 'C', 'B', 'F']):
            saved = self.create_rubric(names)
            self.engine.dispose()
            response = self.client.get('/api/rubrics/' + saved['rubric_id'])
            self.assertEqual(response.status_code, 200)
            self.assertEqual([c['criterion_name'] for c in response.json()['criteria']], names)
            available = self.client.get('/api/rubrics').json()['rubrics']
            self.assertIn(saved, available)

    def test_invalid_definitions_rejected(self):
        for names in ([], [' '], ['Clarity', ' clarity ']):
            response = self.client.post('/api/rubrics', json=rubric_payload(names), headers=self.admin)
            self.assertEqual(response.status_code, 422)
        for malformed in ({}, 'invalid', [None], [{'criterion_id': 'a', 'criterion_name': 'A', 'scale_max': 10}]):
            response = self.client.post('/api/rubrics', json={'name': 'Test', 'criteria': malformed}, headers=self.admin)
            self.assertEqual(response.status_code, 422)
        payload = rubric_payload(['A', 'B'])
        payload['criteria'][1]['criterion_id'] = 'criterion-0'
        self.assertEqual(self.client.post('/api/rubrics', json=payload, headers=self.admin).status_code, 422)

    def test_admin_only_creation_and_saved_rubrics_immutable(self):
        self.assertEqual(self.client.post('/api/rubrics', json=rubric_payload()).status_code, 401)
        saved = self.create_rubric()
        self.create_session(saved['rubric_id'])
        token = self.login()['jwt_token']
        self.assertEqual(self.client.post('/api/rubrics', json=rubric_payload(),
                         headers={'Authorization': 'Bearer ' + token}).status_code, 403)
        for method in (self.client.put, self.client.patch, self.client.delete):
            self.assertEqual(method('/api/rubrics/' + saved['rubric_id'], headers=self.admin).status_code, 405)

    def exercise_scoring_and_report(self, rubric_id, names):
        session_id = self.create_session(rubric_id)
        logins = [self.login(slot) for slot in range(2)]
        self.assertEqual([c['criterion_name'] for c in logins[0]['rubric_config']['criteria']], names)
        for index, login in enumerate(logins):
            for student in login['student_list']:
                response = self.client.post('/api/scores/submit', headers={'Authorization': 'Bearer ' + login['jwt_token']}, json={
                    'session_id': session_id, 'panelist_id': login['panelist_id'], 'student_id': student['student_id'],
                    'scores': [{'criterion': name, 'value': (5 if student['name'] == 'A' else 3) - index} for name in reversed(names)],
                })
                self.assertEqual(response.status_code, 200, response.text)
        with self.factory() as db:
            summary = reports.build_consolidated_report_summary(db, db.get(Session, session_id))
            for student in summary.students:
                self.assertEqual([c.criterion_name for c in student.criteria], names)
                self.assertEqual(student.submission_count, 2)
                for criterion in student.criteria:
                    self.assertEqual({s.final_score for s in criterion.panelist_scores}, {5, 4} if student.name == 'A' else {3, 2})
                view = scores.ScoreConsolidationEngine.build_view(db, session_id, student.student_id)
                self.assertEqual([c.criterion for c in view.criteria], names)
            rows = reports._summary_csv_rows(summary)
            self.assertEqual(list(dict.fromkeys(row['criterion_name'] for row in rows)), names)

    def test_custom_session_login_scoring_student_isolation_consolidation_report(self):
        self.exercise_scoring_and_report(self.create_rubric()['rubric_id'], NAMES)

    def test_legacy_rubric_and_session_report(self):
        with self.factory() as db:
            db.add(Rubric(rubric_id='legacy', name='Legacy'))
            db.commit()
            self.assertEqual(SessionRepository(db).get_rubric_config('legacy')['criteria'], DEFAULT_RUBRIC_CRITERIA)
        self.exercise_scoring_and_report('legacy', [c['criterion_name'] for c in DEFAULT_RUBRIC_CRITERIA])

    def test_missing_unknown_duplicate_and_out_of_range_scores_rejected(self):
        session_id = self.create_session(self.create_rubric(['A', 'B', 'C'])['rubric_id'])
        login = self.login()
        valid = [{'criterion': name, 'value': 4} for name in ['A', 'B', 'C']]
        for invalid in (valid[:2], valid + [{'criterion': 'Fake Criterion', 'value': 4}], valid + valid[:1],
                        [{'criterion': 'A', 'value': 6}] + valid[1:]):
            response = self.client.post('/api/scores/submit', headers={'Authorization': 'Bearer ' + login['jwt_token']}, json={
                'session_id': session_id, 'panelist_id': login['panelist_id'],
                'student_id': login['student_list'][0]['student_id'], 'scores': invalid,
            })
            self.assertEqual(response.status_code, 422, response.text)

    def test_readiness_rejects_persisted_empty_and_malformed_criteria(self):
        with self.factory() as db:
            repo = SessionRepository(db)
            for criteria in ([], [{'criterion_name': 'A'}], 'broken'):
                rubric = Rubric(name='Invalid', criteria=criteria)
                db.add(rubric)
                db.commit()
                self.assertFalse(repo.is_rubric_usable(repo.get_rubric_config(rubric.rubric_id)))

    def test_nlp_only_suggests_supported_criteria(self):
        criteria = self.create_rubric()['criteria']
        for text in ('Too short', 'The system uses a database because the architecture supports validation. ' * 5):
            suggestions = analyzeTranscript(text, criteria)
            self.assertEqual([s.criterion_name for s in suggestions], ['Clarity'])
        defaults = analyzeTranscript('The system uses a database because the architecture supports validation. ' * 5, DEFAULT_RUBRIC_CRITERIA)
        self.assertEqual(len(defaults), 4)
        self.assertTrue(all(s.score is not None for s in defaults))

    def test_builtin_default_remains_selectable_after_saving_custom_rubric(self):
        self.create_rubric()
        available = self.client.get('/api/rubrics').json()['rubrics']
        self.assertIn('default-defense-rubric', [r['rubric_id'] for r in available])
        session_id = self.create_session('default-defense-rubric', expected_rubric_id=None)
        response = self.client.get(f'/api/sessions/{session_id}/rubric', headers=self.admin)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['criteria'], DEFAULT_RUBRIC_CRITERIA)

    def test_five_criteria_are_all_required_and_reported(self):
        names = [*NAMES, 'Research Novelty']
        self.exercise_scoring_and_report(self.create_rubric(names)['rubric_id'], names)
