---
myst:
  html_meta:
    "description": "Install Attendance Certificates for Plone in a Plone 6.2 backend, with the Volto or the Aurora frontend."
    "property=og:description": "Install Attendance Certificates for Plone in a Plone 6.2 backend, with the Volto or the Aurora frontend."
    "property=og:title": "Install Attendance Certificates for Plone"
    "keywords": "Plone, Attendance Certificates for Plone, install, Volto, Aurora, how-to"
---

(how-to-install)=

# Install Attendance Certificates for Plone

This guide installs the add-on in an existing Plone 6.2 site, and then one frontend for it: Volto or Aurora.
You need Plone 6.2 on Python 3.11 to 3.14.
For Volto you need a Volto 19 project, and for Aurora a project of Plone Aurora `1.0.0-alpha.39` or later.
<!-- source: packages/collective-certificates/pyproject.toml -->
<!-- source: packages/volto-certificates/package.json -->
<!-- source: packages/aurora-certificates/package.json -->

Both frontends work with the same backend and the same data.
Choose the one that your site uses: Volto is the Plone 6 frontend built with React and Semantic UI, and Aurora is the Plone Aurora frontend built with Quanta.
The screenshots of the documentation show both, side by side, in [components](../reference/components.md).

## Backend

1. Add the package to your Python environment.
   With uv, from your project directory:

    ```shell
    uv add collective.certificates
    ```

    <!-- source: packages/collective-certificates/pyproject.toml -->

2. Restart the Plone instance.
   The package registers itself with `plone.autoinclude.plugin`, so Plone loads its ZCML at startup and no `zcml` line is needed.
   <!-- source: packages/collective-certificates/pyproject.toml -->

3. In the Plone site, open **Site Setup**, then **Add-ons**, and install **Attendance Certificates for Plone**.
   The profile depends on `plone.volto`, and it adds the **Certificate Template** and **Certificate** content types.
   <!-- source: packages/collective-certificates/src/collective/certificates/profiles/default/metadata.xml -->
   <!-- source: packages/collective-certificates/src/collective/certificates/profiles/default/types/CertificateTemplate.xml -->

The package ships no example content.
The repository of the add-on has a demo site for each frontend, in its `backend` folder: the `demo` package, with a `volto` and an `aurora` profile.
Use them to try the add-on, not in a production site.
<!-- source: backend/src/demo/profiles/volto/metadata.xml -->
<!-- source: backend/src/demo/profiles/aurora/metadata.xml -->

## Grant the add permissions

The install profile grants the add permissions to no role, not even Manager.
Until the site grants them, the **Add** menu does not offer **Certificate Template** or **Certificate**, and the REST and Python APIs cannot create certificates.
<!-- source: packages/collective-certificates/src/collective/certificates/profiles/default/rolemap.xml -->
<!-- source: packages/collective-certificates/src/collective/certificates/permissions.zcml -->

The two permissions are **collective.certificates: Add CertificateTemplate** and **collective.certificates: Add Certificate**.
Grant them in the **Security** tab of the site root in the ZMI, or in a `rolemap.xml` file of a policy profile.
Declare this add-on as a dependency of the policy profile, so that its file applies after the install profile.
This example grants both permissions to Manager and Site Administrator:

```xml
<?xml version="1.0" encoding="utf-8"?>
<rolemap>
  <permissions>
    <permission acquire="False"
                name="collective.certificates: Add CertificateTemplate"
    >
      <role name="Manager" />
      <role name="Site Administrator" />
    </permission>
    <permission acquire="False"
                name="collective.certificates: Add Certificate"
    >
      <role name="Manager" />
      <role name="Site Administrator" />
    </permission>
  </permissions>
</rolemap>
```

<!-- source: packages/collective-certificates/src/collective/certificates/profiles/default/rolemap.xml -->

## Frontend: Volto

1. Add the package to your Volto project's dependencies, then install it.
   It needs the shared package `@plone-collective/certificates`, which comes with it.

    ```shell
    pnpm add @plone-collective/volto-certificates
    ```

    <!-- source: packages/volto-certificates/package.json -->

2. Add it to the `addons` list of `volto.config.js`:

    ```javascript
    const addons = ["@plone-collective/volto-certificates"];
    ```

    <!-- source: volto/volto.config.js -->

3. Restart the frontend.
   The designer widgets are registered by the add-on's configuration, so the template edit form shows the **Design** field once Volto is running with the add-on.
   <!-- source: packages/volto-certificates/src/index.ts -->
   <!-- source: packages/volto-certificates/src/config/widgets.ts -->

## Frontend: Aurora

1. Add the package to your Aurora project's dependencies, then install it.
   It needs the shared package `@plone-collective/certificates`, which comes with it.

    ```shell
    pnpm add @plone-collective/aurora-certificates
    ```

    <!-- source: packages/aurora-certificates/package.json -->

2. Register it in `registry.config.ts`, next to the add-ons of Aurora itself:

    ```typescript
    import { addons } from '@plone/aurora/registry.config';

    addons.push('@plone-collective/aurora-certificates');

    export { addons };
    ```

    <!-- source: aurora/registry.config.ts -->

3. Restart the frontend.
   The certificate views, the verification page and the widgets are registered by the add-on's configuration, so the template edit form shows the **Design** field once Aurora is running with the add-on.
   <!-- source: packages/aurora-certificates/index.ts -->
   <!-- source: packages/aurora-certificates/config/routes.ts -->

## Check the installation

- The **Add** menu of a folder offers **Certificate Template**, once the add permissions are granted.
- Editing a template shows a **Design** field with an **Open designer** button, once a background image is uploaded.

If the designer does not appear, check that the frontend was restarted with the add-on registered, and that the backend profile is installed.

## Next steps

- [Your first certificate template](../tutorials/your-first-certificate-template.md), to design a template and create a certificate.
- [Components](../reference/components.md), to see each component in Volto and in Aurora.
- [Add a font](add-a-font.md), to use fonts beyond the bundled ones.
