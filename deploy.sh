#!/usr/bin/env bash
set -Eeuo pipefail

# Deploy the checked-out commit on the VPS. This does not update DNS or WordPress.
APP_DIR=/srv/kcinduction/repository
RELEASE_ROOT=/srv/kcinduction/releases
CURRENT_LINK=/srv/kcinduction/current
ENV_FILE=/etc/kcinduction/kcinduction.env
SERVICE=kcinduction

[[ "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)" == "$APP_DIR" ]] || {
  echo "Run this script from the repository at $APP_DIR." >&2
  exit 1
}
[[ -f "$ENV_FILE" && -d "$RELEASE_ROOT" ]] || {
  echo "Missing production environment file or releases directory." >&2
  exit 1
}
[[ ! -e "$CURRENT_LINK" || -L "$CURRENT_LINK" ]] || {
  echo "$CURRENT_LINK must be a symlink." >&2
  exit 1
}

cd "$APP_DIR"
if ! git -c safe.directory="$APP_DIR" diff --quiet || ! git -c safe.directory="$APP_DIR" diff --cached --quiet; then
  echo "Tracked files have uncommitted changes; preserve or resolve them before deploying:" >&2
  git -c safe.directory="$APP_DIR" status --short >&2
  exit 1
fi
SHA="$(git -c safe.directory="$APP_DIR" rev-parse --short=7 HEAD)"

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

# NODE_ENV=production is expected; TypeScript is still needed during the build.
npm ci --include=dev --no-audit --no-fund
npm run build
test -f .next-local/standalone/server.js
test -d .next-local/static

RELEASE="$RELEASE_ROOT/$SHA-$(date +%Y%m%d-%H%M%S)"
[[ ! -e "$RELEASE" ]] || { echo "Release already exists: $RELEASE" >&2; exit 1; }
mkdir -p "$RELEASE/.next-local"
cp -a .next-local/standalone/. "$RELEASE/"
cp -a .next-local/static "$RELEASE/.next-local/static"
cp -a public "$RELEASE/public"
# The systemd service runs as kcinduction, not root. Next.js writes image cache
# files and ISR prerender segments alongside the built app routes. Allow writes
# to those directories while keeping the built source files read-only.
mkdir -p "$RELEASE/.next-local/cache"
chown kcinduction:kcinduction "$RELEASE/.next-local/cache"
chmod 750 "$RELEASE/.next-local/cache"
find "$RELEASE/.next-local/server/app" -type d -exec chown kcinduction:kcinduction {} +
find "$RELEASE/.next-local/server/app" -type d -exec chmod 750 {} +

PREVIOUS="$(readlink -f "$CURRENT_LINK" || true)"
ln -sfnT "$RELEASE" "$CURRENT_LINK"
systemctl restart "$SERVICE" || true
sleep 2
if ! systemctl is-active --quiet "$SERVICE"; then
  if [[ -n "$PREVIOUS" && -d "$PREVIOUS" ]]; then
    ln -sfnT "$PREVIOUS" "$CURRENT_LINK"
    systemctl restart "$SERVICE" || true
  fi
  echo "Service failed to restart; previous release restored when available." >&2
  exit 1
fi

systemctl --no-pager --full status "$SERVICE"
echo "Active release: $(readlink -f "$CURRENT_LINK")"
