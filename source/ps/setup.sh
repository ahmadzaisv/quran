#!/bin/bash
# setup.sh <clone of the repository>: puts the site (branch gh-pages) and the sources (branch app) where the scripts look for them
set -e
R=$(cd "$1" && pwd); mkdir -p /home/claude/app
cd "$R"; git fetch -q origin gh-pages app
[ -d /home/claude/site ] || git worktree add -f /home/claude/site origin/gh-pages --detach -q
[ -d /home/claude/src ] || git worktree add -f /home/claude/src origin/app --detach -q
[ -e /home/claude/app/data ] || ln -s /home/claude/site/data /home/claude/app/data
[ -e /home/claude/ps ] || ln -s /home/claude/src/source/ps /home/claude/ps
[ -e /home/claude/hadith ] || ln -s /home/claude/src/source/hadith /home/claude/hadith
cd /home/claude/ps; python3 next.py 1 | tail -1
