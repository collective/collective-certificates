# syntax=docker/dockerfile:1
ARG PLONE_VERSION=6.2.4
FROM plone/server-builder:${PLONE_VERSION} AS builder
ARG PLONE_VERSION

WORKDIR /app

# Built from the repository root: `docker build . -f backend/Dockerfile`.
# The demo project goes to `src`, and the add-on to
# `packages/collective-certificates`, where `../packages` in `mx.ini` finds it.
COPY backend/scripts/ scripts/
COPY backend src
COPY packages/collective-certificates packages/collective-certificates

# Install local requirements and pre-compile mo files
RUN <<EOT
    set -e
    bin/pip install mxdev uv
    sed -i 's/-e .\[test\]/./g' src/mx.ini
    sed -i '/^extras = test$/d' src/mx.ini
    cd /app/src
    # remove potentially existing virtualenv from local build
    rm -rf .venv
    ../bin/mxdev -c mx.ini
    ../bin/uv pip install -r requirements-mxdev.txt
    ../bin/python /compile_mo.py
EOT

FROM plone/server-prod-config:${PLONE_VERSION}

LABEL maintainer="Érico Andrei <ericof@plone.org>" \
      org.label-schema.name="collective-certificates-backend" \
      org.label-schema.description="Attendance Certificates for Plone backend image." \
      org.label-schema.vendor="Érico Andrei"

# Copy /app from builder
COPY --from=builder /app /app

RUN <<EOT
    set -e
    ln -s /data /app/var
EOT
