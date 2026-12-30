#!/usr/bin/env bash
# bash setup/make_repo.sh TARGET_FOLDER   copies the studio into an (empty) repository folder and puts the workflow in place
set -euo pipefail
HERE=$(cd "$(dirname "$0")/.." && pwd); T=${1:?give the repository folder}; mkdir -p "$T"
[ -e "$T/data/history.json" ] && { echo "There is already a studio in $T. Nothing was changed."; exit 1; }
cp -r "$HERE"/{SKILL.md,config.json,package.json,engine,references,scenarios,data,setup} "$T"/; mkdir -p "$T/.github/workflows" "$T/scenarios/done"
cp "$HERE/setup/render.yml" "$T/.github/workflows/render.yml"; cp "$HERE/setup/gitignore.txt" "$T/.gitignore"; touch "$T/scenarios/done/.gitkeep"
echo "Studio copied to $T. Next: fill in the PASTE_ and YOURNAME values in config.json, commit and push."
