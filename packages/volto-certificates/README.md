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
