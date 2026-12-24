---
myst:
  html_meta:
    "description": "The components of Attendance Certificates for Plone in Volto and in Aurora, side by side."
    "property=og:description": "The components of Attendance Certificates for Plone in Volto and in Aurora, side by side."
    "property=og:title": "Components of Attendance Certificates for Plone"
    "keywords": "Plone, Attendance Certificates for Plone, Volto, Aurora, components, screenshots"
---

(reference-components)=

# Components

Each frontend shows the same components, with the same data.
A certificate template built in Volto renders in Aurora, and the other way round.
This page shows each component in both frontends, on the same content, with the screenshots of the documentation.
The screenshots are captured by the script `make docs-screenshots`, so they show the add-on as it is in this version.

The components are:

- the **certificate view**, which shows an issued certificate to the person it was issued to;
- the **template view**, which shows a certificate template to a manager;
- the **verification page**, the page the QR code of a certificate opens, at `/verify/<uid>`;
- the **blueprint widget**, the **Design** field of the template edit form;
- the **sample data widget**, the values the designer uses to draw the page;
- the **designer**, the full-screen editor that places the elements of the page.

## Certificate view

The view of an issued certificate.
It names the holder and the event, shows the details printed on the certificate, and links to the verification page and to the PDF.

| Volto | Aurora |
| --- | --- |
| ![The certificate view in Volto](../_static/screenshots/volto/certificate-view.png) | ![The certificate view in Aurora](../_static/screenshots/aurora/certificate-view.png) |

## Template view

The view of a certificate template.
It shows the sample certificate, the images of the template and the actions a manager has, such as editing the template and downloading the CSV template.

| Volto | Aurora |
| --- | --- |
| ![The template view in Volto](../_static/screenshots/volto/template-view.png) | ![The template view in Aurora](../_static/screenshots/aurora/template-view.png) |

## Verification page

The page the QR code of a certificate opens, at `/verify/<uid>`.
For a valid certificate it confirms the certificate, with its name, its event and the SHA-256 fingerprint of its file.
For an unknown certificate it says that no certificate has that ID.

| Volto (valid) | Aurora (valid) |
| --- | --- |
| ![The verification page of a valid certificate in Volto](../_static/screenshots/volto/verify-valid.png) | ![The verification page of a valid certificate in Aurora](../_static/screenshots/aurora/verify-valid.png) |

| Volto (unknown) | Aurora (unknown) |
| --- | --- |
| ![The verification page of an unknown certificate in Volto](../_static/screenshots/volto/verify-unknown.png) | ![The verification page of an unknown certificate in Aurora](../_static/screenshots/aurora/verify-unknown.png) |

## Blueprint widget

The **Design** field of the template edit form.
It shows the background of the template, the number of elements of the page, and the **Open designer** button.

| Volto | Aurora |
| --- | --- |
| ![The blueprint widget in Volto](../_static/screenshots/volto/blueprint-widget.png) | ![The blueprint widget in Aurora](../_static/screenshots/aurora/blueprint-widget.png) |

## Sample data widget

The **Sample data** field of the template edit form.
It lists the values the designer uses to draw the page.
Its **Edit sample data** button opens a dialog with one field per value.

| Volto | Aurora |
| --- | --- |
| ![The sample data widget in Volto](../_static/screenshots/volto/sample-data-widget.png) | ![The sample data widget in Aurora](../_static/screenshots/aurora/sample-data-widget.png) |

The dialog that edits the sample data:

| Volto | Aurora |
| --- | --- |
| ![The sample data dialog in Volto](../_static/screenshots/volto/sample-data-dialog.png) | ![The sample data dialog in Aurora](../_static/screenshots/aurora/sample-data-dialog.png) |

## Designer

The full-screen designer.
Its page, shown here, is the background of the template with the elements placed over it.
The elements are listed beside the page, with their properties panel, and the toolbar adds text, images and QR codes, undoes changes, zooms and applies the blueprint.
Both frontends draw the page with the same blueprint, so the positions of the elements are the same.

| Volto | Aurora |
| --- | --- |
| ![The page of the designer in Volto](../_static/screenshots/volto/designer.png) | ![The page of the designer in Aurora](../_static/screenshots/aurora/designer.png) |
