import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch
from datetime import date, datetime
from sqlalchemy import MetaData, create_engine, inspect, text
from alembic.migration import MigrationContext
from alembic.operations import Operations
from app.db.base import Base


class ReasoningMigrationTests(unittest.TestCase):
    def test_populated_previous_schema_upgrade_downgrade_upgrade(self):
        previous = MetaData()
        for table in Base.metadata.sorted_tables:
            table.to_metadata(previous)
        consolidated = previous.tables['consolidated_scores']
        for constraint in list(consolidated.constraints):
            if 'source_score_id' in constraint.columns:
                consolidated.constraints.remove(constraint)
        consolidated._columns.remove(consolidated.c.source_score_id)
        previous.tables['panelist_scores']._columns.remove(previous.tables['panelist_scores'].c.reason)
        assignment = previous.tables['session_panelists']
        assignment._columns.remove(assignment.c.credential_hash)
        assignment._columns.remove(assignment.c.credential_version)
        engine = create_engine('sqlite://')
        previous.create_all(engine)
        path = Path(__file__).parents[1] / 'alembic/versions/d72a9c4e813b_score_reasoning_and_panelist_credentials.py'
        spec = importlib.util.spec_from_file_location('reasoning_migration', path)
        migration = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(migration)
        self.assertEqual(migration.down_revision, 'c193f7a42d60')
        with engine.begin() as connection:
            connection.execute(previous.tables['users'].insert().values(user_id='panel', name='Legacy panelist', role='panelist'))
            connection.execute(previous.tables['sessions'].insert().values(
                session_id='s', title='Legacy', session_code='LEGACY', password_hash='old', defense_date=date.today()))
            connection.execute(assignment.insert().values(session_id='s', panelist_id='panel'))
            values = dict(session_id='s', student_id='student', panelist_id='panel', criterion='Clarity', final_score=4, submitted_at=datetime.now())
            connection.execute(previous.tables['panelist_scores'].insert().values(score_id='old-score', **values))
            connection.execute(consolidated.insert().values(consolidation_id='old-consolidation', **values))
            with patch.object(migration, 'op', Operations(MigrationContext.configure(connection))):
                migration.upgrade()
                self.assertIsNone(connection.execute(text('SELECT reason FROM panelist_scores')).scalar())
                self.assertIsNone(connection.execute(text('SELECT source_score_id FROM consolidated_scores')).scalar())
                self.assertEqual(connection.execute(text('SELECT credential_version FROM session_panelists')).scalar(), 0)
                self.assertIsNone(connection.execute(text('SELECT credential_hash FROM session_panelists')).scalar())
                migration.downgrade()
                self.assertNotIn('reason', {c['name'] for c in inspect(connection).get_columns('panelist_scores')})
                migration.upgrade()
            self.assertEqual(connection.execute(text('SELECT final_score FROM panelist_scores')).scalar(), 4)
            self.assertEqual(connection.execute(text('SELECT final_score FROM consolidated_scores')).scalar(), 4)
        engine.dispose()
