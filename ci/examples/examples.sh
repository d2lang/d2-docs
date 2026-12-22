#!/bin/sh
set -eu
cd -- "$(dirname "$0")/../.."
exec node ci/examples/render.cjs "$@"
