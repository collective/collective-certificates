# @plone-collective/certificates

The shared core of [collective.certificates](https://github.com/collective/collective-certificates): the certificate blueprint, its validation, and the rendering of certificates to SVG, with no React and no UI.

Both frontend add-ons use it:

- [`@plone-collective/volto-certificates`](https://github.com/collective/collective-certificates/tree/main/packages/volto-certificates) for Volto sites.
- [`@plone-collective/aurora-certificates`](https://github.com/collective/collective-certificates/tree/main/packages/aurora-certificates) for Plone Aurora sites.

You do not install it on its own: the add-on that you use depends on it.

## Install

```bash
pnpm add @plone-collective/certificates
```

Import its modules from the package, for example:

```ts
import { validate } from '@plone-collective/certificates/blueprint/validate';
```

## 📸 Screenshots

The designer of both frontends, which this package draws the page for.

| Volto | Aurora |
| --- | --- |
| ![The designer in Volto](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/volto/designer.png) | ![The designer in Aurora](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/aurora/designer.png) |

## Development

This package is built with the Volto or the Aurora app of the repository, which lists it in its workspace. Run its tests with `make test` from the repository root.
