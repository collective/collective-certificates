# @plone-collective/aurora-certificates

Aurora add-on of [collective.certificates](https://github.com/collective/collective-certificates): generate and store participation certificates for events, in a [Plone Aurora](https://github.com/plone/aurora) site.

It offers the Certificate and CertificateTemplate views, the verification page at `/verify/:uid`, and the certificate designer, which the `certificate_blueprint` and `certificate_sample_data` widgets use. It is built with Quanta and `@plone/components`.

The Volto counterpart is [`@plone-collective/volto-certificates`](https://github.com/collective/collective-certificates/tree/main/packages/volto-certificates). It offers the same features, with the same data, for Volto sites.

The add-on needs the shared core [`@plone-collective/certificates`](https://github.com/collective/collective-certificates/tree/main/packages/certificates), which it installs with it, and the backend add-on [`collective.certificates`](https://github.com/collective/collective-certificates/tree/main/packages/collective-certificates).

## Install

```bash
pnpm add @plone-collective/aurora-certificates
```

Add it to the add-ons of your Aurora project's `registry.config.ts`:

```ts
addons.push('@plone-collective/aurora-certificates');
```

Then install the backend add-on in the Plone site (`collective.certificates:default`).
