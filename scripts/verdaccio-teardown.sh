#!/usr/bin/env bash
set -euo pipefail

# Reverses the work done by verdaccio-setup.sh.
#
# Usage:
#   ./scripts/verdaccio-teardown.sh                        # stop service; keep verdaccio + pm2 installed
#   ./scripts/verdaccio-teardown.sh --uninstall            # also uninstall verdaccio globally
#   ./scripts/verdaccio-teardown.sh --uninstall --remove-pm2  # also uninstall pm2

UNINSTALL_VERDACCIO=false
REMOVE_PM2=false

for arg in "$@"; do
  [[ "$arg" == "--uninstall"   ]] && UNINSTALL_VERDACCIO=true
  [[ "$arg" == "--remove-pm2"  ]] && REMOVE_PM2=true
done

echo "=== Verdaccio Local Registry Teardown ==="
echo ""

# ── 1. Stop and remove Verdaccio from pm2 ────────────────────────────────────

if command -v pm2 &>/dev/null; then
  if pm2 describe verdaccio &>/dev/null 2>&1; then
    echo "Stopping Verdaccio via pm2..."
    pm2 stop verdaccio
    pm2 delete verdaccio
    pm2 save --force
    echo "✓ Verdaccio stopped and removed from pm2."
  else
    echo "✓ Verdaccio is not managed by pm2 (nothing to stop)."
  fi
else
  echo "✓ pm2 not found — skipping pm2 teardown."
fi

# ── 2. Remove pm2 from auto-start ────────────────────────────────────────────
#    Only if no other pm2 processes remain, or if --remove-pm2 was passed.

if command -v pm2 &>/dev/null && $REMOVE_PM2; then
  echo "Removing pm2 from auto-start..."
  UNSTARTUP_OUTPUT=$(pm2 unstartup 2>&1)
  UNSTARTUP_CMD=$(echo "$UNSTARTUP_OUTPUT" | grep -E "^\s*sudo|^\s*env PATH" | head -1 | xargs || true)
  if [ -n "$UNSTARTUP_CMD" ]; then
    echo ""
    echo "⚠ pm2 needs an elevated command to remove its auto-start entry."
    echo "  Copy and run:"
    echo ""
    echo "  $UNSTARTUP_CMD"
    echo ""
  else
    echo "✓ pm2 auto-start removed."
  fi
fi

# ── 3. Optionally uninstall Verdaccio ────────────────────────────────────────

if $UNINSTALL_VERDACCIO; then
  if command -v verdaccio &>/dev/null; then
    echo "Uninstalling Verdaccio globally..."
    npm uninstall -g verdaccio
    echo "✓ Verdaccio uninstalled."
  else
    echo "✓ Verdaccio is not installed globally."
  fi
else
  echo ""
  echo "Note: Verdaccio is still installed globally."
  echo "      To remove it: ./scripts/verdaccio-teardown.sh --uninstall"
fi

# ── 4. Optionally uninstall pm2 ──────────────────────────────────────────────

if $REMOVE_PM2; then
  if command -v pm2 &>/dev/null; then
    echo "Uninstalling pm2 globally..."
    npm uninstall -g pm2
    echo "✓ pm2 uninstalled."
  else
    echo "✓ pm2 is not installed globally."
  fi
fi

# ── 5. Remove Verdaccio auth token from ~/.npmrc ─────────────────────────────

NPMRC="$HOME/.npmrc"
if grep -q "^//localhost:4873/:" "$NPMRC" 2>/dev/null; then
  grep -v "^//localhost:4873/:" "$NPMRC" > "$NPMRC.tmp" && mv "$NPMRC.tmp" "$NPMRC"
  echo "✓ Removed auth token for localhost:4873 from ~/.npmrc."
else
  echo "✓ No auth token entry to remove from ~/.npmrc."
fi

# ── Done ─────────────────────────────────────────────────────────────────────

echo ""
echo "Note: Verdaccio's config and cached packages are NOT removed."
echo "  Config:   ~/.config/verdaccio/config.yaml"
echo "  Storage:  ~/.local/share/verdaccio/  (or as set in config)"
echo "  Remove those manually if you no longer need the cached packages."
echo ""
echo "Teardown complete."
