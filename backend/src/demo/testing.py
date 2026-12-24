from collective.certificates.testing import FIXTURE as ADDON_FIXTURE
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from typing import Any


class Layer(PloneSandboxLayer):
    """The add-on's test site, with the demo package's ZCML loaded.

    The example profiles are not applied here: each test applies the one it
    needs, with ``@pytest.mark.portal(profiles=[...])``.
    """

    defaultBases = (ADDON_FIXTURE,)

    def setUpZope(self, app: Any, configurationContext: Any) -> None:
        import demo

        self.loadZCML(package=demo)


FIXTURE = Layer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="Demo:IntegrationTesting",
)
