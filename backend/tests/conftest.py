from demo.testing import INTEGRATION_TESTING
from pytest_plone import fixtures_factory

import os


# Compile .po files when the layers register translations.
os.environ.setdefault("zope_i18n_compile_mo_files", "true")

pytest_plugins = ["pytest_plone"]


globals().update(
    fixtures_factory((
        (INTEGRATION_TESTING, "integration"),
    ))
)
