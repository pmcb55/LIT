#!/usr/bin/env bash
set -euo pipefail

# Sets up Verdaccio as a persistent local npm registry using pm2.
# pm2 handles the OS-specific auto-start mechanism on macOS, Linux, and Windows.
#
# Re-running this script is safe — each step is skipped if already done.

echo "=== Verdaccio Local Registry Setup ==="
echo ""

# ── 1. Install Verdaccio ─────────────────────────────────────────────────────

if ! command -v verdaccio &>/dev/null; then
  echo "Installing Verdaccio globally..."
  npm install -g verdaccio
  echo "✓ Verdaccio installed."
else
  echo "✓ Verdaccio already installed ($(verdaccio --version))."
fi

# ── 2. Install pm2 ───────────────────────────────────────────────────────────

if ! command -v pm2 &>/dev/null; then
  echo "Installing pm2 globally..."
  npm install -g pm2
  echo "✓ pm2 installed (version: $(pm2 --version)."
else
  echo "✓ pm2 already installed (version: $(pm2 --version))."
fi

# ── 3. Start Verdaccio via pm2 ───────────────────────────────────────────────

if pm2 describe verdaccio &>/dev/null 2>&1; then
  echo "✓ Verdaccio is already managed by pm2."
else
  echo "Starting Verdaccio via pm2..."
  pm2 start verdaccio --name verdaccio
  echo "✓ Verdaccio started."
fi

pm2 save --force
echo "✓ pm2 process list saved."

# ── 4. Register pm2 for auto-start on login/boot ────────────────────────────
#    pm2 startup prints the OS-specific command needed to register itself.
#    On Linux this typically requires sudo; on macOS it is usually self-contained.

echo ""
echo "Configuring auto-start on login..."
STARTUP_OUTPUT=$(pm2 startup 2>&1) || true

# Extract any privileged command pm2 says needs to be run
STARTUP_CMD=$(echo "$STARTUP_OUTPUT" | grep -E "^\s*sudo|^\s*env PATH" | head -1 | xargs || true)

if [ -z "$STARTUP_CMD" ]; then
  echo "✓ Auto-start configured by pm2."
else
  echo ""
  echo "⚠ pm2 needs an elevated command to finish the auto-start setup."
  echo "  Copy and run the following, then re-run this script:"
  echo ""
  echo "  $STARTUP_CMD"
  echo ""
  echo "  Afterwards, run: pm2 save"
fi

# ── 5. Create Verdaccio user and store the real JWT in ~/.npmrc ──────────────
#    npm v7+ validates the _authToken with the registry before publishing.
#    We use Verdaccio's user-creation API to get a real JWT and store it.

NPMRC="$HOME/.npmrc"
REGISTRY="http://localhost:4873"
VERD_USER="local-dev"
VERD_PASS="local-dev"
VERD_EMAIL="dev@localhost"

# PUT to Verdaccio's user endpoint — creates the user or re-authenticates if it
# already exists (Verdaccio treats PUT as "create or update").
RESPONSE=$(curl -sf -X PUT "$REGISTRY/-/user/org.couchdb.user:$VERD_USER" \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"$VERD_USER\",\"password\":\"$VERD_PASS\",\"email\":\"$VERD_EMAIL\",\"type\":\"user\"}" 2>/dev/null || true)

TOKEN=$(echo "$RESPONSE" | python3 -c "import sys,json; print(json.load(sys.stdin).get('token',''))" 2>/dev/null || true)

if [ -n "$TOKEN" ]; then
  # Remove any stale auth line for this registry, then write the fresh token.
  grep -v "^//localhost:4873/:" "$NPMRC" > "$NPMRC.tmp" 2>/dev/null && mv "$NPMRC.tmp" "$NPMRC" || true
  echo "//localhost:4873/:_authToken=$TOKEN" >> "$NPMRC"
  echo "✓ Verdaccio user '$VERD_USER' created/updated and auth token written to ~/.npmrc."
else
  echo "⚠ Could not auto-create Verdaccio user. Is Verdaccio running?"
  echo "  Run manually: npm login --registry $REGISTRY"
fi

# ── Done ─────────────────────────────────────────────────────────────────────

echo ""
echo "Registry:  http://localhost:4873"
echo "Config:    ~/.config/verdaccio/config.yaml"
echo "Logs:      pm2 logs verdaccio"
echo ""
echo "To publish LIT libraries from this project:"
echo "  npm install && npx nx run-many -t build && npx nx release publish --registry http://localhost:4873"
echo ""
echo "To consume in another project, add to its .npmrc:"
echo "  @pmcb55:registry=http://localhost:4873"
