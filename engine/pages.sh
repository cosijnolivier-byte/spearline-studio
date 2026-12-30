#!/usr/bin/env bash
# open: puts the gh-pages branch next to the repo, in ../pages. save: adds the new files, drops old ones, pushes.
set -euo pipefail
KEEP=$(python3 -c "import json;print(json.load(open('config.json'))['hosting']['keep_days'])")
if [ "$1" = open ]; then
  if git ls-remote --exit-code --heads origin gh-pages >/dev/null 2>&1; then git fetch -q origin +gh-pages:refs/heads/gh-pages; git worktree add -q ../pages gh-pages
  else git worktree add -q --detach ../pages; (cd ../pages && git checkout -q --orphan gh-pages && git rm -rfq --ignore-unmatch . ); fi
  mkdir -p ../pages/media ../pages/.stamps; touch ../pages/.nojekyll
else
  [ -f public/media/latest.json ] || { echo "nothing was built"; exit 0; }
  cp public/media/* ../pages/media/; NOW=$(date +%s)
  for f in public/media/*.mp4; do if [ -e "$f" ]; then echo "$NOW" > "../pages/.stamps/$(basename "$f" .mp4)"; fi; done
  for s in ../pages/.stamps/*; do if [ -e "$s" ] && [ $((NOW - $(cat "$s"))) -gt $((KEEP * 86400)) ]; then rm -f "../pages/media/$(basename "$s")".* "$s"; fi; done
  cd ../pages; git config user.name spearline-studio; git config user.email studio@users.noreply.github.com; git add -A
  # one commit only, so old videos do not pile up in the history
  T=$(git write-tree); C=$(git commit-tree "$T" -m "media"); git update-ref refs/heads/gh-pages "$C"; git push -q -f origin gh-pages; echo "hosted $(ls media | grep -c mp4) videos"
fi
