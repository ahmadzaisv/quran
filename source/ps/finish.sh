#!/bin/bash
# finish.sh: checks the new texts, writes the files of the app and pushes both branches
set -e
cd /home/claude/ps; python3 apply.py write | grep -v '^   '; python3 lint.py
N=$(python3 -c "import json;x=json.load(open('/home/claude/app/data/h/index.json'));print(sum(map(sum,x['own']['ps'].values())))")
for d in site:gh-pages src:app; do cd /home/claude/${d%%:*}; git add -A; git commit -qm "Hadiths in Pashto: $N of 34095" || true
  for i in 1 2 3; do git fetch -q origin ${d##*:}; git rebase -q FETCH_HEAD && git push -q origin HEAD:${d##*:} && break; sleep 5; done; git log --oneline -1; done
