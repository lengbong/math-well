#!/usr/bin/env bash
# GitHub Pages용 정적 사이트를 만들어 gh-pages 브랜치에 올린다.
# 저장소 Settings → Pages → "Deploy from a branch" → gh-pages / (root) 로 한 번 설정해 두면 된다.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO_NAME="${REPO_NAME:-math-well}"
SRC_SHA="$(git rev-parse --short HEAD)"

rm -rf out
NEXT_PUBLIC_BASE_PATH="/${REPO_NAME}" npm run build
touch out/.nojekyll

WT="$(mktemp -d)"
trap 'git worktree remove --force "$WT" >/dev/null 2>&1 || true' EXIT
if git ls-remote --exit-code --heads origin gh-pages >/dev/null 2>&1; then
  git fetch -q origin gh-pages
  git worktree add -q "$WT" FETCH_HEAD
  git -C "$WT" checkout -q -B gh-pages
else
  git worktree add -q --detach "$WT"
  git -C "$WT" checkout -q --orphan gh-pages
fi
git -C "$WT" rm -rqf . >/dev/null 2>&1 || true
cp -a out/. "$WT"/
git -C "$WT" add -A
if git -C "$WT" diff --cached --quiet; then
  echo "바뀐 것이 없어요."
else
  git -C "$WT" commit -qm "사이트 배포 (${SRC_SHA})"
  git -C "$WT" push -q origin gh-pages
  echo "gh-pages에 올렸어요: https://lengbong.github.io/${REPO_NAME}/"
fi
