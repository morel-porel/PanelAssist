import importlib.util
import unittest
from pathlib import Path
from unittest.mock import patch

from alembic.migration import MigrationContext
from alembic.operations import Operations
from sqlalchemy import MetaData, create_engine, inspect

from app.db.database import Base


class ScoreSuggestionMigrationTests(unittest.TestCase):
    def test_upgrade_creates_score_suggestions_table(self):
        previous = MetaData()
        for table in Base.metadata.sorted_tables:
            if table.name != "score_suggestions":
                table.to_metadata(previous)

        engine = create_engine("sqlite://")
        previous.create_all(engine)
        path = Path(__file__).parents[1] / "alembic/versions/f1a2b3c4d5e6_create_score_suggestions.py"
        spec = importlib.util.spec_from_file_location("score_suggestion_migration", path)
        migration = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(migration)

        with engine.begin() as connection:
            with patch.object(
                migration,
                "op",
                Operations(MigrationContext.configure(connection)),
            ):
                migration.upgrade()
            self.assertIn("score_suggestions", inspect(connection).get_table_names())
            migration_table = inspect(connection).get_columns("score_suggestions")
            self.assertEqual(
                {column["name"] for column in migration_table},
                {
                    "suggestion_id",
                    "session_id",
                    "student_id",
                    "panelist_id",
                    "criterion_id",
                    "criterion_name",
                    "score",
                    "is_insufficient",
                    "transcript_snapshot",
                    "generated_at",
                },
            )
            with patch.object(
                migration,
                "op",
                Operations(MigrationContext.configure(connection)),
            ):
                migration.downgrade()
            self.assertNotIn("score_suggestions", inspect(connection).get_table_names())
        engine.dispose()


if __name__ == "__main__":
    unittest.main()
