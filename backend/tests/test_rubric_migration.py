"""Exercise C1 against populated pre-C1 tables, without a production database."""
import importlib.util
import sys
import unittest
from datetime import date, datetime
from pathlib import Path
from unittest.mock import patch

from alembic.migration import MigrationContext
from alembic.operations import Operations
from alembic.config import Config
from alembic.script import ScriptDirectory
from sqlalchemy import create_engine, inspect, MetaData, select

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.db.base import Base


class RubricMigrationTests(unittest.TestCase):
    def test_populated_previous_schema_upgrade_downgrade_upgrade(self):
        # The only model schema change in C1 is rubrics.criteria. Clone the
        # previous dev metadata and seed legacy data before running the migration.
        previous = MetaData()
        for table in Base.metadata.sorted_tables:
            table.to_metadata(previous)
        previous.tables['rubrics']._columns.remove(previous.tables['rubrics'].c.criteria)
        engine = create_engine('sqlite://')
        previous.create_all(engine)
        migration_path = Path(__file__).resolve().parents[1] / 'alembic/versions/c193f7a42d60_persist_rubric_criteria.py'
        spec = importlib.util.spec_from_file_location('c1_migration', migration_path)
        migration = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(migration)
        with engine.begin() as connection:
            connection.execute(previous.tables['rubrics'].insert().values(rubric_id='legacy', name='Legacy'))
            connection.execute(previous.tables['sessions'].insert().values(
                session_id='legacy-session', title='Legacy session', session_code='LEGACY',
                password_hash='existing', defense_date=date.today(), status='Closed', rubric_id='legacy'))
            connection.execute(previous.tables['panelist_scores'].insert().values(
                score_id='historical-score', session_id='legacy-session', student_id='student-a',
                panelist_id='panelist-a', criterion='Clarity', final_score=4, submitted_at=datetime.now()))
            with patch.object(migration, 'op', Operations(MigrationContext.configure(connection))):
                migration.upgrade()
                self.assertIn('criteria', {c['name'] for c in inspect(connection).get_columns('rubrics')})
                self.assertIsNone(connection.execute(select(Base.metadata.tables['rubrics'].c.criteria)).scalar())
                migration.downgrade()
                self.assertNotIn('criteria', {c['name'] for c in inspect(connection).get_columns('rubrics')})
                migration.upgrade()
            self.assertEqual(connection.execute(select(previous.tables['sessions'].c.rubric_id)).scalar(), 'legacy')
            self.assertEqual(connection.execute(select(previous.tables['panelist_scores'].c.final_score)).scalar(), 4)
        engine.dispose()

    def test_single_head_descends_from_previous_dev_head(self):
        config = Config()
        config.set_main_option('script_location', str(Path(__file__).resolve().parents[1] / 'alembic'))
        scripts = ScriptDirectory.from_config(config)
        self.assertEqual(scripts.get_heads(), ['d72a9c4e813b'])
        self.assertEqual(scripts.get_revision('c193f7a42d60').down_revision, 'b827ea6f1042')
