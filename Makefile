### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-eu -o pipefail -O inherit_errexit -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

CURRENT_DIR:=$(shell dirname $(realpath $(lastword $(MAKEFILE_LIST))))

include repoplone.mk

# Settings of the repository, from repository.toml
REPOSITORY_SETTINGS := $(shell $(REPOSITORY) settings dump)
# $(call setting,<jq filter>): one value of the settings
setting = $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '$(1)')
# $(call component,<component name>,<key>): one value of a component
component = $(call setting,.components[] | select(.name == "$(1)") | .$(2))

PROJECT_NAME := $(call setting,.name)
IMAGE_NAME_PREFIX := $(call setting,.container_images_prefix)
export PLONE_VERSION := $(call component,backend,base_package_version)
export VOLTO_VERSION := $(call component,volto,volto_version)
export AURORA_VERSION := $(call component,aurora,base_package_version)

# The local stack of docker-compose.yml: its hostnames, and the frontends it
# starts, as profiles
export STACK_BASE_HOSTNAME ?= $(PROJECT_NAME).localhost
export STACK_VOLTO_HOSTNAME ?= $(STACK_BASE_HOSTNAME)
export STACK_AURORA_HOSTNAME ?= aurora.$(STACK_BASE_HOSTNAME)
STACK_PROFILES ?= volto aurora
COMPOSE := docker compose -f docker-compose.yml $(foreach profile,$(STACK_PROFILES),--profile $(profile))

RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

.PHONY: all
all: install

.PHONY: help
help: ## This help message
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "PROJECT_NAME: $(PROJECT_NAME)"
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "VOLTO_VERSION: $(VOLTO_VERSION)"
	@echo "AURORA_VERSION: $(AURORA_VERSION)"
	@echo "IMAGE_NAME_PREFIX: $(IMAGE_NAME_PREFIX)"

###########################################
# Volto frontend (port 3000)
###########################################
.PHONY: volto-install
volto-install:  ## Install the Volto frontend
	$(MAKE) -C "./volto/" install

.PHONY: volto-build
volto-build:  ## Build the Volto frontend
	$(MAKE) -C "./volto/" build

.PHONY: volto-start
volto-start:  ## Start the Volto frontend on port 3000
	$(MAKE) -C "./volto/" start

.PHONY: volto-test
volto-test:  ## Test the Volto add-on and the core
	$(MAKE) -C "./volto/" ci-test

###########################################
# Aurora frontend (port 3100)
###########################################
.PHONY: aurora-install
aurora-install:  ## Install the Aurora frontend
	$(MAKE) -C "./aurora/" install

.PHONY: aurora-build
aurora-build:  ## Build the Aurora frontend
	$(MAKE) -C "./aurora/" build

.PHONY: aurora-start
aurora-start:  ## Start the Aurora frontend on port 3100
	$(MAKE) -C "./aurora/" start

.PHONY: aurora-test
aurora-test:  ## Test the Aurora add-on and the core
	$(MAKE) -C "./aurora/" ci-test

###########################################
# Backend: the demo site and collective.certificates
###########################################
.PHONY: backend-install
backend-install:  ## Create the virtual environment and install the demo site with the add-on
	$(MAKE) -C "./backend/" install
	$(MAKE) backend-create-site

.PHONY: backend-create-site
backend-create-site: ## Create a Plone site with the example content
	$(MAKE) -C "./backend/" create-site

.PHONY: backend-start
backend-start: ## Start the Plone backend on port 8080
	$(MAKE) -C "./backend/" start

.PHONY: backend-test
backend-test: ## Test the backend and the add-on
	$(MAKE) -C "./backend/" test

###########################################
# Environment
###########################################
.PHONY: install
install: ## Install the backend, both frontends and the documentation tools
	$(MAKE) backend-install
	$(MAKE) volto-install
	$(MAKE) aurora-install
	$(MAKE) docs-install

.PHONY: clean
clean: ## Clean the installations
	$(MAKE) -C "./backend/" clean
	$(MAKE) -C "./volto/" clean
	$(MAKE) -C "./aurora/" clean

###########################################
# QA
###########################################
.PHONY: format
format: ## Format the codebase
	$(MAKE) -C "./backend/" format
	$(MAKE) -C "./volto/" format
	$(MAKE) -C "./aurora/" format

.PHONY: lint
lint: ## Lint the codebase, without changing it
	$(MAKE) -C "./backend/" lint
	$(MAKE) -C "./volto/" lint
	$(MAKE) -C "./aurora/" lint

.PHONY: check
check: format lint ## Format and lint the codebase

###########################################
# Testing
###########################################
.PHONY: test
test: backend-test volto-test aurora-test ## Test the codebase

###########################################
# Documentation
###########################################
.PHONY: storybook-build
storybook-build: ## Build the Storybooks of both frontends
	VOLTO_STORYBOOK_URL=./volto $(MAKE) -C "./aurora/" storybook-build
	$(MAKE) -C "./volto/" storybook-build STORYBOOK_BUILD_DIR=$(CURRENT_DIR)/aurora/.storybook-build/volto

.PHONY: storybook-test
storybook-test: ## Test every story of the built Aurora Storybook
	$(MAKE) -C "./aurora/" storybook-test

.PHONY: docs-install
docs-install: ## Install the documentation tools in the repository virtual environment
	$(MAKE) -C "./docs/" install

.PHONY: docs-html
docs-html: ## Build the documentation in docs/_build/html
	$(MAKE) -C "./docs/" html

.PHONY: docs-screenshots
docs-screenshots: ## Capture the documentation screenshots of both frontends (the backend and both frontends must be running)
	$(MAKE) -C "./volto/" docs-screenshots
	$(MAKE) -C "./aurora/" docs-screenshots

###########################################
# Container images, built from this root
###########################################
.PHONY: build-images
build-images: ## Build the backend, Volto and Aurora images
	docker build . -f backend/Dockerfile -t $(IMAGE_NAME_PREFIX)-backend:$(PLONE_VERSION)
	docker build . -f volto/Dockerfile -t $(IMAGE_NAME_PREFIX)-volto:$(VOLTO_VERSION) --build-arg VOLTO_VERSION=$(VOLTO_VERSION)
	docker build . -f aurora/Dockerfile -t $(IMAGE_NAME_PREFIX)-aurora:$(AURORA_VERSION) --build-arg AURORA_VERSION=$(AURORA_VERSION)

###########################################
# Local stack
###########################################
.PHONY: stack-start
stack-start: ## Local stack: start the services of both profiles
	$(COMPOSE) up -d --build
	@echo "Volto: http://$(STACK_VOLTO_HOSTNAME)  Aurora: http://$(STACK_AURORA_HOSTNAME)"

.PHONY: stack-status
stack-status: ## Local stack: check the status
	$(COMPOSE) ps

.PHONY: stack-stop
stack-stop: ## Local stack: stop the services
	$(COMPOSE) stop

.PHONY: stack-rm
stack-rm: ## Local stack: remove the services and their volumes
	$(COMPOSE) down -v
