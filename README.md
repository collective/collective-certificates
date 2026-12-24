# Attendance Certificates for Plone 🚀

[![Built with Cookieplone](https://img.shields.io/badge/built%20with-Cookieplone-0083be.svg?logo=cookiecutter)](https://github.com/plone/cookieplone-templates/)
[![Black code style](https://img.shields.io/badge/code%20style-black-000000.svg)](https://github.com/psf/black)
[![CI](https://github.com/collective/collective-certificates/actions/workflows/main.yml/badge.svg)](https://github.com/collective/collective-certificates/actions/workflows/main.yml)

Generate and store participation certificates for events.

The documentation is at https://collective.github.io/collective-certificates/.

## Frontends 🖥️

The add-on has two frontends, with the same data and the same designer:

| Frontend | Package | Built with |
| --- | --- | --- |
| Volto | [`@plone-collective/volto-certificates`](https://www.npmjs.com/package/@plone-collective/volto-certificates) | Volto 19, Semantic UI |
| Aurora | [`@plone-collective/aurora-certificates`](https://www.npmjs.com/package/@plone-collective/aurora-certificates) | Plone Aurora, Quanta |

Both need the shared package [`@plone-collective/certificates`](https://www.npmjs.com/package/@plone-collective/certificates), which they install with them.
The backend is [`collective.certificates`](https://pypi.org/project/collective.certificates/), for Plone 6.2.

![The designer in Volto](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/volto/designer.png)

![The designer in Aurora](https://raw.githubusercontent.com/collective/collective-certificates/main/docs/docs/_static/screenshots/aurora/designer.png)

## Features ✨

- **Certificate templates**: a background image sets the page size, and a design places text, image and QR code elements on the page.
  Dates are written in a format chosen from a list, such as `31/12/2026` or `December 31, 2026`.
  The images, such as a signature or a logo, are Image items inside the template.
- **Designer**: a full-screen editor in the template's edit form, with drag and resize, snapping guides, undo and redo, keyboard shortcuts and sample data.
  Elements can be reordered by drag and drop, in both frontends.
- **Validation**: a blueprint is checked on the server (`@validate-blueprint`) against the same rules the designer applies.
- **Rendering**: certificates are produced as PDF or PNG, from SVG rasterized with resvg.
- **Stored certificates**: each issued certificate keeps its file, the values it was rendered with and its template's UID.
  It prints its own UID and its verification address, the site's `/verify/<uid>`.
- **Public verification**: anyone holding a certificate opens `/verify/<uid>`, which shows whether it is valid, what it certifies and a download link.
- **Permissions**: adding templates and certificates needs dedicated permissions, which no role has until the site grants them.
- **Fields**: full name, event name, event start and end dates, responsible person and total hours, plus the computed certificate UID and verification URL.
- **Fonts**: Inter, EB Garamond and Caveat ship with the backend.
  More fonts can be read from a directory set in the Plone registry.
- **REST API**: `@preview`, `@render`, `@validate-blueprint` and `@create-certificate` services on each template.

## Use from another add-on 🧩

Other add-ons can issue certificates through the Python API:

```python
from collective.certificates.api import create_certificate
from plone import api

template = api.content.get(path="/certificate-templates/attendance")
certificate = create_certificate(
    template,
    {"full_name": "Patrick Stewart", "event_name": "Star Trek: Picard"},
    "/events/plone-conference/certificates",
    format="pdf",
)
```

The data must include every field token the blueprint uses, or `MissingFields` is raised.
The certificate's own UID and verification URL are filled in during creation.
The caller commits the transaction.

## Quick Start 🏁

### Prerequisites ✅

-   An [operating system](https://6.docs.plone.org/install/create-project-cookieplone.html#prerequisites-for-installation) that runs all the requirements mentioned.
-   [uv](https://6.docs.plone.org/install/create-project-cookieplone.html#uv)
-   [nvm](https://6.docs.plone.org/install/create-project-cookieplone.html#nvm)
-   [Node.js and pnpm](https://6.docs.plone.org/install/create-project.html#node-js) 24
-   [Make](https://6.docs.plone.org/install/create-project-cookieplone.html#make)
-   [Git](https://6.docs.plone.org/install/create-project-cookieplone.html#git)
-   [Docker](https://docs.docker.com/get-started/get-docker/) (optional)


### Installation 🔧

1.  Clone this repository, then change your working directory.

    ```shell
    git clone git@github.com:collective/collective-certificates.git
    cd collective-certificates
    ```

2.  Install this code base: the backend, both frontends and the documentation tools.

    ```shell
    make install
    ```


### Fire Up the Servers 🔥

1.  Create a new Plone site on your first run.

    ```shell
    make backend-create-site
    ```

2.  Start the backend at http://localhost:8080/.

    ```shell
    make backend-start
    ```

3.  In a new shell session, start a frontend: Volto at http://localhost:3000/, or Aurora at http://localhost:3100/.

    ```shell
    make volto-start
    ```

    ```shell
    make aurora-start
    ```

### Local Stack Deployment 📦

Deploy a local Docker Compose environment that includes the following.

- Docker images for the backend, Volto and Aurora 🖼️
- A stack with a Traefik router and a Plone ZEO server 🗃️
- Volto at [http://collective-certificates.localhost](http://collective-certificates.localhost), and Aurora at [http://aurora.collective-certificates.localhost](http://aurora.collective-certificates.localhost) 🌐

Each frontend is a Docker Compose profile, `volto` or `aurora`.
The hostnames and the image prefix come from the `STACK_*` environment variables.
Run the following commands in a shell session.

```shell
make stack-start
```

Your Plone site is now up and running locally. 🚀

## Project structure 🏗️

This monorepo consists of the following distinct sections:

- **packages**: the packages that are published.
  - `packages/collective-certificates`: the Python add-on `collective.certificates`, published to PyPI.
  - `packages/certificates`: the shared core `@plone-collective/certificates`, with no React UI, published to npm.
  - `packages/volto-certificates`: the Volto add-on `@plone-collective/volto-certificates`, published to npm.
  - `packages/aurora-certificates`: the Aurora add-on `@plone-collective/aurora-certificates`, published to npm.
- **backend**: the Plone 6.2 demo site, installed with uv.
  It has the `demo` package, with a `volto` and an `aurora` profile for the example content.
- **volto**: the Volto app that installs the Volto add-on.
- **aurora**: the Plone Aurora app that installs the Aurora add-on.
- **docs**: the documentation, published at https://collective.github.io/collective-certificates/.

Each package has its own README, with its install instructions.
The [volto/README.md](https://github.com/collective/collective-certificates/blob/main/volto/README.md) and [aurora/README.md](https://github.com/collective/collective-certificates/blob/main/aurora/README.md) describe the apps.

### Why this structure? 🤔

- All necessary codebases to run the site are contained within the repository (excluding existing add-ons for Plone and React).
- Specific GitHub Workflows are triggered based on changes in each codebase (refer to .github/workflows).
- Simplifies the creation of Docker images for each codebase.
- Demonstrates Plone installation/setup without buildout.

## Code quality assurance 🧐

To check your code against quality standards, run the following shell command.

```shell
make check
```

### Format the codebase 🪄

To format and rewrite the code base, ensuring it adheres to quality standards, run the following shell command.

```shell
make format
```

| Section | Tool | Description | Configuration |
| --- | --- | --- | --- |
| backend | Ruff | Python code formatting, imports sorting  | [`backend/pyproject.toml`](https://github.com/collective/collective-certificates/blob/main/backend/pyproject.toml) |
| backend | `zpretty` | XML and ZCML formatting  | -- |
| frontends | ESLint | Fixes most common frontend issues | [`packages/volto-certificates/.eslintrc.js`](https://github.com/collective/collective-certificates/blob/main/packages/volto-certificates/.eslintrc.js) |
| frontends | prettier | Format JS and Typescript code  | [`volto/.prettierrc`](https://github.com/collective/collective-certificates/blob/main/volto/.prettierrc) |
| frontends | Stylelint | Format Styles (css, less, sass)  | [`volto/.stylelintrc`](https://github.com/collective/collective-certificates/blob/main/volto/.stylelintrc) |

Formatters can also be run within the `backend`, `volto` or `aurora` folders.

### Linting the codebase 🔍

To check the code without changing it, run the following shell command.

```shell
make lint
```

| Section | Tool | Description | Configuration |
| --- | --- | --- | --- |
| backend | Ruff | Checks code formatting, imports sorting  | [`backend/pyproject.toml`](https://github.com/collective/collective-certificates/blob/main/backend/pyproject.toml) |
| backend | Pyroma | Checks Python package metadata  | -- |
| backend | check-python-versions | Checks Python version information  | -- |
| backend | `zpretty` | Checks XML and ZCML formatting  | -- |
| frontends | ESLint | Checks JS / Typescript lint | [`packages/volto-certificates/.eslintrc.js`](https://github.com/collective/collective-certificates/blob/main/packages/volto-certificates/.eslintrc.js) |
| frontends | prettier | Check JS / Typescript formatting  | [`volto/.prettierrc`](https://github.com/collective/collective-certificates/blob/main/volto/.prettierrc) |
| frontends | Stylelint | Check Styles (css, less, sass) formatting  | [`volto/.stylelintrc`](https://github.com/collective/collective-certificates/blob/main/volto/.stylelintrc) |

Linters can be run individually within the `backend`, `volto` or `aurora` folders.

## Tests 🧪

```shell
make test
```

The frontends' acceptance tests use Playwright: `make ci-acceptance-test` in `volto` and in `aurora`, against the demo backend.

## Documentation 📚

```shell
make docs-html
```

The screenshots of the documentation are captured by a script, `make docs-screenshots`, with the demo backend and both frontends running.

## Credits and acknowledgements 🙏

Generated using [Cookieplone (2.0.2)](https://github.com/plone/cookieplone) and [cookieplone-templates (5443a7e)](https://github.com/plone/cookieplone-templates/commit/5443a7e62d92961adac49d7a705a18526b7e3037) on 2026-10
A special thanks to all contributors and supporters!
