#!/usr/bin/env bash
# Builds the deployable app: the Node server entry and its service
# declaration, the FastAPI app with its static frontend, and the Python
# dependencies vendored into the build output.
set -euo pipefail
cd "$(dirname "$0")/.."

export PIP_BREAK_SYSTEM_PACKAGES=1
export PIP_ROOT_USER_ACTION=ignore

if ! python3 -m pip --version >/dev/null 2>&1; then
  echo "pip not found; bootstrapping it"
  curl -sS https://bootstrap.pypa.io/get-pip.py -o /tmp/get-pip.py
  python3 /tmp/get-pip.py --user --break-system-packages
fi

rm -rf dist
mkdir -p dist/app/router dist/app/frontend dist/vendor

# The server entry and the service declaration it imports must be in the
# build output.
cp server.mjs dist/server.mjs
cp service.mjs dist/service.mjs

# The FastAPI app and the static frontend it serves.
cp MediaLoop/app.py MediaLoop/db.py MediaLoop/models.py MediaLoop/images.py dist/app/
cp MediaLoop/router/*.py dist/app/router/
cp MediaLoop/frontend/* dist/app/frontend/

# Python dependencies, vendored so they ship with the build output.
python3 -m pip install --no-cache-dir --no-compile --target dist/vendor -r MediaLoop/requirements.txt
