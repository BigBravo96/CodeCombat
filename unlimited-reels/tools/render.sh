#!/usr/bin/env bash
# Build, check and render one film to renders/<id>-<orientation>.mp4
#   tools/render.sh films/koi-pond.mjs          # vertical + horizontal
#   tools/render.sh films/koi-pond.mjs v        # vertical only
set -euo pipefail
cd "$(dirname "$0")/.."
SPEC="$1"; ONLY="${2:-}"
ID="$(basename "$SPEC" .mjs)"
HF="$PWD/node_modules/.bin/hyperframes"
node tools/build.mjs "$SPEC" ${ONLY:+--only "$ONLY"}
mkdir -p renders
for O in vertical horizontal; do
  [[ -n "$ONLY" && "${O:0:1}" != "$ONLY" ]] && continue
  DIR="out/$ID-$O"
  [[ -d "$DIR" ]] || continue
  echo "== check $DIR"
  (cd "$DIR" && "$HF" check --json > .check.json 2>/dev/null) || { echo "check failed: $DIR/.check.json"; exit 1; }
  echo "== render $DIR"
  (cd "$DIR" && "$HF" render -o "../../renders/$ID-$O.mp4" --quality "${QUALITY:-looks}" 2>&1 | tail -3)
done
ls -la renders/ | grep "$ID" || true
