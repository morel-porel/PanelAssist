"""Upgrade a populated copy of the previous dev schema, never a live database."""
import importlib.util
from datetime import date, datetime
from pathlib import Path
import unittest
from unittest.mock import patch
from alembic.migration import MigrationContext
from alembic.operations import Operations
from sqlalchemy import MetaData, create_engine, inspect, select
from app.db.base import Base


class CriterionLibraryMigrationTests(unittest.TestCase):
    def test_populated_previous_head_upgrade_downgrade_upgrade_preserves_history(self):
        previous = MetaData()
        for table in Base.metadata.sorted_tables:
            if table.name != 'criterion_library':
                table.to_metadata(previous)
        engine = create_engine('sqlite://')
        previous.create_all(engine)
        path = Path(__file__).parents[1] / 'alembic/versions/e84b2d9c610a_criterion_library.py'
        spec = importlib.util.spec_from_file_location('criterion_migration', path)
        migration = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(migration)
        self.assertEqual(migration.down_revision, 'd72a9c4e813b')
        custom = [{'criterion_id': 'custom', 'criterion_name': 'Research Novelty', 'description': 'Historical description'}]
        with engine.begin() as connection:
            connection.execute(previous.tables['users'].insert().values(user_id='owner', name='Owner', role='session_admin'))
            connection.execute(previous.tables['rubrics'].insert(), [dict(rubric_id='legacy', name='Legacy', criteria=None), dict(rubric_id='custom', name='Custom', criteria=custom)])
            for rid in (None, 'legacy', 'custom'):
                connection.execute(previous.tables['sessions'].insert().values(session_id=str(rid), title='Historical', session_code=str(rid), password_hash='hash', defense_date=date.today(), status='Closed', rubric_id=rid))
            connection.execute(previous.tables['panelist_scores'].insert().values(score_id='old', session_id='custom', student_id='student', panelist_id='panel', criterion='Research Novelty', final_score=4, reason='Existing reason', submitted_at=datetime.now()))
            before = {name: connection.execute(select(previous.tables[name])).all() for name in ('rubrics', 'sessions', 'panelist_scores')}
            with patch.object(migration, 'op', Operations(MigrationContext.configure(connection))):
                migration.upgrade()
                self.assertIn('criterion_library', inspect(connection).get_table_names())
                connection.execute(Base.metadata.tables['criterion_library'].insert().values(criterion_id='new', created_by='owner', criterion_name='New', normalized_name='new', description='Description', category='Custom'))
                migration.downgrade()
                self.assertNotIn('criterion_library', inspect(connection).get_table_names())
                migration.upgrade()
            for name, rows in before.items():
                self.assertEqual(connection.execute(select(previous.tables[name])).all(), rows)
        engine.dispose()
