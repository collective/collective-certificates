# Demo site for collective.certificates

This Plone 6.2 site develops and demonstrates [collective.certificates](https://github.com/collective/collective-certificates/tree/main/packages/collective-certificates).

It has two example-content profiles, one for each frontend:

- `demo:volto`: example content for the Volto frontend of the add-on.
- `demo:aurora`: the same example content, for the Aurora frontend.

Install the add-on with `collective.certificates:default` and then one of the example profiles.

## Development

From the repository root:

```bash
make backend-install
make backend-start
```

`make backend-install` creates the virtual environment at `.venv`, in the repository root, and installs the demo app with the add-on from `packages/collective-certificates`.
