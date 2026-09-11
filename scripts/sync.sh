#!/bin/sh
# 스캔 → 커밋 → 푸시 → 배포. 맥에서 주기적으로 돌리면 맥이 꺼진 뒤에도
# GitHub(STATUS.md)와 hq.noluga.com(요약판)에 마지막 스냅샷이 남는다.
set -e
cd "$(dirname "$0")/.."

# 폰(GitHub 앱)에서 고친 TODO.md를 먼저 받아온다
git pull --rebase --autostash --quiet
node scripts/scan.mjs --fetch

git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "chore(status): 스캔 $(date '+%Y-%m-%d %H:%M')"
  git push -q
fi
npx wrangler deploy
