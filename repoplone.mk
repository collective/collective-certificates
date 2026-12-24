# repoplone, the tool that reads repository.toml and releases the packages.
# Repoplone 2 is needed for the spec 2 of repository.toml; `uvx` runs it
# without installing it.
REPOSITORY ?= uvx --prerelease=allow --from "repoplone>=2.0.0a5" repoplone
