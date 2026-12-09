#!/bin/bash
# Print The Cut Navigator's anonymous visit counts from Netlify Blobs.
# Needs the Netlify CLI, logged in and linked to this project (netlify status).
#   bash tools/visit-stats.sh            today, this month, all time
#   bash tools/visit-stats.sh 2026-12    one month, day by day
set -euo pipefail
cd "$(dirname "$0")/.."

count() { # count keys under a prefix in the "visits" store
  netlify blobs:list visits --prefix "$1" --json 2>/dev/null |
    python3 -c 'import json,sys; print(len(json.load(sys.stdin).get("blobs", [])))'
}

if [ $# -eq 1 ]; then
  month="$1"
  echo "Devices in $month: $(count "m/$month/")"
  netlify blobs:list visits --prefix "d/$month-" --json 2>/dev/null |
    python3 -c '
import json, sys, collections
days = collections.Counter(b["key"].split("/")[1] for b in json.load(sys.stdin).get("blobs", []))
for day in sorted(days): print(f"  {day}  {days[day]}")'
else
  today=$(date -u +%Y-%m-%d)
  echo "Devices today (UTC $today): $(count "d/$today/")"
  echo "Devices this month:          $(count "m/${today:0:7}/")"
  echo "Devices all time:            $(count "u/")"
fi
