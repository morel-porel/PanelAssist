import os
import unittest
from unittest.mock import patch

from app.core import security


class SecurityConfigTests(unittest.TestCase):
    def test_secret_key_rejects_missing_and_placeholder_values(self):
        for value in (None, "", "changeme", "change-me"):
            with self.subTest(value=value):
                with patch.dict(os.environ, {}, clear=True):
                    if value is not None:
                        os.environ["SECRET_KEY"] = value
                    with self.assertRaisesRegex(RuntimeError, "SECRET_KEY"):
                        security._load_secret_key()

        with patch.dict(os.environ, {"SECRET_KEY": "test-only-secret"}):
            self.assertEqual(security._load_secret_key(), "test-only-secret")


if __name__ == "__main__":
    unittest.main()
