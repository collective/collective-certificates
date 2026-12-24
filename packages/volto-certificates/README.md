# @plone-collective/volto-certificates

Volto add-on of [collective.certificates](https://github.com/collective/collective-certificates): generate and store participation certificates for events, in a Volto site.

It offers the Certificate and CertificateTemplate views, the verification page at `/verify/:uid`, and the certificate designer, which the `certificate_blueprint` and `certificate_sample_data` widgets use.

The Aurora counterpart is [`@plone-collective/aurora-certificates`](https://github.com/collective/collective-certificates/tree/main/packages/aurora-certificates). It offers the same features, with the same data, for Plone Aurora sites.

The add-on needs the shared core [`@plone-collective/certificates`](https://github.com/collective/collective-certificates/tree/main/packages/certificates), which it installs with it, and the backend add-on [`collective.certificates`](https://github.com/collective/collective-certificates/tree/main/packages/collective-certificates).

## Install

```bash
pnpm add @plone-collective/volto-certificates
```

Add it to the `addons` of your project's `volto.config.js`:

```js
const addons = ['@plone-collective/volto-certificates'];
```

Then install the backend add-on in the Plone site (`collective.certificates:default`).

## 📸 Screenshots

The Volto and Aurora frontends side by side, with the same data: the certificate view, the verification page and the designer.
The full comparison of every component is in the [documentation](https://collective.github.io/collective-certificates/reference/components.html).

| Volto | Aurora |
| --- | --- |
| ![The certificate view in Volto](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/volto/certificate-view.png) | ![The certificate view in Aurora](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/aurora/certificate-view.png) |
| ![The verification page in Volto](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/volto/verify-valid.png) | ![The verification page in Aurora](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/aurora/verify-valid.png) |
| ![The designer in Volto](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/volto/designer.png) | ![The designer in Aurora](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/aurora/designer.png) |

