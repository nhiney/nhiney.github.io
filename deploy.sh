#!/bin/bash
set -e

REPO_ROOT=$(git rev-parse --show-toplevel)
WORKTREE_DIR=$(mktemp -d)
BRANCH="gh-pages"

# Gitignored routes under portfolio/app (e.g. the private thesis deck) exist only
# locally. Park them outside app/ while building so they never reach the public
# gh-pages branch; cleanup always moves them back.
PRIVATE_STASH="$REPO_ROOT/portfolio/.private-routes"

cleanup() {
  cd "$REPO_ROOT"
  if [ -d "$PRIVATE_STASH" ]; then
    for parked in "$PRIVATE_STASH"/*; do
      [ -e "$parked" ] && mv "$parked" "$REPO_ROOT/portfolio/app/"
    done
    rmdir "$PRIVATE_STASH" 2>/dev/null || true
  fi
  git worktree remove "$WORKTREE_DIR" --force 2>/dev/null || true
  rm -rf "$WORKTREE_DIR"
}
trap cleanup EXIT

mkdir -p "$PRIVATE_STASH"
for route in $(git -C "$REPO_ROOT" ls-files --others --ignored --exclude-standard --directory portfolio/app); do
  echo "Excluding private route from build: $route"
  mv "$REPO_ROOT/${route%/}" "$PRIVATE_STASH/"
done

echo "Building portfolio..."
cd "$REPO_ROOT/portfolio"
if [ "${SKIP_WAKATIME_SYNC:-0}" != "1" ]; then
  echo "Syncing WakaTime total..."
  bun run sync:wakatime
fi
# Fresh export dir so nothing from an earlier local build is published.
rm -rf "$REPO_ROOT/portfolio/out"
# Google Fonts now and then answers with a font URL Next cannot read, which fails the build; a retry gets the usual one.
bun run build || bun run build || bun run build

echo "Preparing gh-pages branch..."
cd "$REPO_ROOT"

if git ls-remote --exit-code origin "$BRANCH" > /dev/null 2>&1; then
  git fetch origin "$BRANCH"
  # The deploy branch carries build artifacts only, and scheduled runs push to
  # it from elsewhere. Always publish on top of the remote tip so a stale local
  # ref cannot build against an old base and get the push rejected.
  git branch -f "$BRANCH" "origin/$BRANCH"
  git worktree add "$WORKTREE_DIR" "$BRANCH"
else
  git worktree add --orphan -b "$BRANCH" "$WORKTREE_DIR"
fi

echo "Syncing build output..."
rsync -a --delete \
  --exclude='.git' \
  "$REPO_ROOT/portfolio/out/" "$WORKTREE_DIR/"

# Required for GitHub Pages to serve _next/ assets without Jekyll processing
touch "$WORKTREE_DIR/.nojekyll"

cd "$WORKTREE_DIR"
git add -A

if git diff --cached --quiet; then
  echo "Nothing changed, skipping deploy."
  exit 0
fi

COMMIT_MSG="deploy: $(date '+%Y-%m-%d %H:%M:%S')"
git \
  -c "core.hooksPath=$REPO_ROOT/.githooks" \
  -c "user.name=Nguyễn Thị Yến Nhi" \
  -c "user.email=nhiyen.engineer@gmail.com" \
  commit -m "$COMMIT_MSG"
git -c "core.hooksPath=$REPO_ROOT/.githooks" push origin "$BRANCH"

echo ""
echo "Deployed to branch '$BRANCH'."
echo "Ensure GitHub Pages is set to serve from: Branch '$BRANCH' / root (/)"
