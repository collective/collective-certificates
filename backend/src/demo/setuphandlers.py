from collective.certificates import logger
from collective.certificates.api import create_certificate
from pathlib import Path
from plone import api
from plone.exportimport import importers
from Products.GenericSetup.tool import SetupTool
from zope.globalrequest import getRequest
from zope.globalrequest import setRequest


EXAMPLE_CONTENT_FOLDER = Path(__file__).parent / "examplecontent"


# The example template and the issued certificate made from it, so that the
# certificate view and the verification page work on a fresh site.
EXAMPLE_TEMPLATE = "starfleet-academy-certificate"
EXAMPLE_CERTIFICATE_DATA = {
    "full_name": "Jean-Luc Picard",
    "event_name": "Star Trek: Picard",
    "event_start_date": "2026-12-01",
    "event_end_date": "2026-12-02",
    "responsible_person": "Ana",
    "total_hours": "8",
}


def create_example_content(portal_setup: SetupTool) -> None:
    """Import the example content shared by the volto and aurora profiles.

    The content is the example template and one issued certificate made from
    it, in the site root.

    :param portal_setup: The site's portal_setup tool, given by GenericSetup.
    """
    portal = api.portal.get()
    # The importer and the certificate creation need a request. A site set up
    # without one (the acceptance layer applies the profiles that way) uses the
    # request of the portal, for the duration of the import only.
    previous = getRequest()
    if previous is None:
        setRequest(portal.REQUEST)
    try:
        importer = importers.get_importer(portal)
        for line in importer.import_site(EXAMPLE_CONTENT_FOLDER):
            logger.info(line)
        template = portal[EXAMPLE_TEMPLATE]
        data = {**dict(template.sample_data), **EXAMPLE_CERTIFICATE_DATA}
        # The site setup runs as the anonymous user: create the certificate as
        # a Manager, the role the demo profiles grant the add permission to.
        with api.env.adopt_roles(["Manager"]):
            certificate = create_certificate(template, data, portal)
    finally:
        if previous is None:
            setRequest(None)
    logger.info(f"Created example certificate {certificate.absolute_url()}")
