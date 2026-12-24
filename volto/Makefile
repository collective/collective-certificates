### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

CURRENT_DIR:=$(shell dirname $(realpath $(lastword $(MAKEFILE_LIST))))

# Recipe snippets for reuse

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

REPOSITORY_SETTINGS := $(shell uvx --prerelease=allow --from "repoplone>=2.0.0a5" repoplone settings dump)

DOCKER_IMAGE=plone/server-dev:${PLONE_VERSION}
DOCKER_IMAGE_ACCEPTANCE=plone/server-acceptance:${PLONE_VERSION}

ADDON_NAME := @plone-collective/volto-certificates
IMAGE_NAME_PREFIX := $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '.container_images_prefix')
IMAGE_NAME_SEPARATOR := -
IMAGE_NAME_PREFIX_WITH_SEPARATOR := $(IMAGE_NAME_PREFIX)$(IMAGE_NAME_SEPARATOR)

IMAGE_TAG=latest
IMAGE_NAME=$(IMAGE_NAME_PREFIX_WITH_SEPARATOR)volto:$(IMAGE_TAG)

# Environment variables to be exported
export VOLTO_VERSION := $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '.frontend.volto_version')
export PLONE_VERSION := $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '.backend.base_package_version')


.PHONY: help
help: ## Show this help
	@echo -e "$$(grep -hE '^\S+:.*##' $(MAKEFILE_LIST) | sed -e 's/:.*##\s*/:/' -e 's/^\(.\+\):\(.*\)/\\x1b[36m\1\\x1b[m:\2/' | column -c2 -t -s :)"

.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "VOLTO_VERSION: $(VOLTO_VERSION)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "ADDON_NAME: $(ADDON_NAME)"
	@echo "IMAGE_NAME: $(IMAGE_NAME)"

# Dev Helpers
.PHONY: clean
clean: ## Clean environment
	@echo "$(RED)==> Cleaning Volto core and node_modules$(RESET)"
	rm -rf core node_modules

.PHONY: install
install: ## Installs the add-on in a development environment
	pnpm dlx mrs-developer missdev --no-config --fetch-https
	pnpm i
	make build-deps

.PHONY: start
start: ## Starts Volto, allowing reloading of the add-on during development
	pnpm start

.PHONY: build
build: ## Build a production bundle for distribution of the project with the add-on
	pnpm build

core/packages/registry/dist: $(shell find core/packages/registry/src -type f)
	pnpm --filter @plone/registry build

core/packages/components/dist: $(shell find core/packages/components/src -type f)
	pnpm --filter @plone/components build

../packages/certificates/dist: $(shell find ../packages/certificates/src -type f)
	pnpm --filter @plone-collective/certificates build

.PHONY: build-deps
build-deps: core/packages/registry/dist core/packages/components/dist ../packages/certificates/dist ## Build dependencies

.PHONY: i18n
i18n: ## Sync i18n
	pnpm --filter $(ADDON_NAME) i18n

.PHONY: ci-i18n
ci-i18n: ## Check if i18n is not synced
	pnpm --filter $(ADDON_NAME) i18n && git diff -G'^[^\"POT]' --exit-code

.PHONY: format
format: ## Format codebase
	pnpm lint:fix
	pnpm prettier:fix
	pnpm stylelint:fix

.PHONY: lint
lint: ## Lint, or catch and remove problems, in code base
	pnpm lint
	pnpm prettier
	pnpm stylelint --allow-empty-input
	pnpm typecheck

.PHONY: release
release: ## Release the add-on on npmjs.org
	pnpm release

.PHONY: release-dry-run
release-dry-run: ## Dry-run the release of the add-on on npmjs.org
	pnpm release

BACKEND_RESOURCES=$(CURRENT_DIR)/../packages/collective-certificates/tests/_resources
BACKEND_SCHEMA=$(CURRENT_DIR)/../packages/collective-certificates/src/collective/certificates/blueprint/schema.json
# The shared core package holds the blueprint code and its fixtures
ADDON_DIR=$(CURRENT_DIR)/../packages/certificates
ADDON_FIXTURES=$(ADDON_DIR)/__fixtures__

.PHONY: fixtures
fixtures: ## Copy the blueprint schema, vectors and goldens from the backend
	@echo "$(GREEN)==> Copy shared fixtures from the backend$(RESET)"
	mkdir -p $(ADDON_FIXTURES)/blueprints $(ADDON_FIXTURES)/expected-svg $(ADDON_FIXTURES)/sample; \
	cp $(BACKEND_SCHEMA) $(ADDON_DIR)/src/blueprint/schema.json; \
	cp $(BACKEND_RESOURCES)/blueprints/*.json $(ADDON_FIXTURES)/blueprints/; \
	cp $(BACKEND_RESOURCES)/expected-svg/*.svg $(ADDON_FIXTURES)/expected-svg/; \
	cp $(BACKEND_RESOURCES)/sample/sample-data.json $(ADDON_FIXTURES)/sample/; \
	cp $(BACKEND_RESOURCES)/*.json $(ADDON_FIXTURES)/

.PHONY: test
test: ## Run unit tests
	pnpm test

.PHONY: ci-test
ci-test: ## Run unit tests in CI
	# Unit Tests need the i18n to be built
	VOLTOCONFIG=$(pwd)/volto.config.js pnpm --filter @plone/volto i18n
	CI=1 pnpm run test

.PHONY: backend-docker-start
backend-docker-start:	## Starts a Docker-based backend for development
	@echo "$(GREEN)==> Start Docker-based Plone Backend$(RESET)"
	docker run -it --rm --name=backend -p 8080:8080 -e SITE=Plone $(DOCKER_IMAGE)

## Storybook
.PHONY: storybook-start
storybook-start: ## Start Storybook server on port 6006
	@echo "$(GREEN)==> Start Storybook$(RESET)"
	pnpm run storybook

.PHONY: storybook-build
# The repository's `make storybook-build` writes it inside the Aurora Storybook
STORYBOOK_BUILD_DIR ?= $(CURRENT_DIR)/.storybook-build
storybook-build: ../packages/certificates/dist ## Build Storybook
	@echo "$(GREEN)==> Build Storybook$(RESET)"
	mkdir -p $(STORYBOOK_BUILD_DIR)
	pnpm run storybook-build -o $(STORYBOOK_BUILD_DIR)

## Acceptance
# The port of the acceptance backend; CI keeps the default.
ACCEPTANCE_PORT ?= 55001

.PHONY: acceptance-frontend-dev-start
acceptance-frontend-dev-start: ## Start acceptance frontend in development mode
	RAZZLE_API_PATH=http://127.0.0.1:$(ACCEPTANCE_PORT)/plone pnpm start

.PHONY: acceptance-frontend-prod-start
acceptance-frontend-prod-start: ## Start acceptance frontend in production mode
	RAZZLE_API_PATH=http://127.0.0.1:$(ACCEPTANCE_PORT)/plone pnpm build && pnpm start:prod

.PHONY: acceptance-backend-start
acceptance-backend-start: ## Start backend acceptance server
	$(MAKE) -C $(CURRENT_DIR)/../backend acceptance-backend-start ACCEPTANCE_PROFILE=volto ACCEPTANCE_PORT=$(ACCEPTANCE_PORT)

.PHONY: ci-acceptance-backend-start
ci-acceptance-backend-start: ## Start backend acceptance server in headless mode for CI
	$(MAKE) -C $(CURRENT_DIR)/../backend acceptance-backend-start ACCEPTANCE_PROFILE=volto ACCEPTANCE_PORT=$(ACCEPTANCE_PORT)

.PHONY: install-acceptance
install-acceptance: ## Install the Playwright browsers used by the acceptance tests
	pnpm exec playwright install --with-deps chromium

.PHONY: acceptance-test
acceptance-test: ## Start the acceptance tests in interactive (UI) mode
	pnpm exec playwright test --ui

.PHONY: ci-acceptance-test
ci-acceptance-test: ## Run the acceptance tests in headless mode for CI
	pnpm exec playwright test --reporter=list,html

.PHONY: docs-screenshots
docs-screenshots: ## Capture the documentation screenshots of the Volto frontend (the demo backend and Volto must be running)
	CAPTURE_SCREENSHOTS=1 pnpm exec playwright test acceptance/tests/docs-screenshots.spec.ts

.PHONY: build-image
build-image:  ## Build Docker Image
	@DOCKER_BUILDKIT=1 docker build . -t $(IMAGE_NAME):$(IMAGE_TAG) -f Dockerfile --build-arg VOLTO_VERSION=$(VOLTO_VERSION)
