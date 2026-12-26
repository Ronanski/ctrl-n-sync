#!/bin/bash
# Warm chain runner (KANA 2026-12-26): the Warm save is pieces of trip-hold.cjs cool (each <= 115 plant min), each from the save of the
# piece before. Usage: bash tools/startsaves/warm-runner.sh <dir> [hot.json]   (run from the tree root, as one background task)
# - resumes from the newest save in <dir>: warm-pN.json (piece N done) or warm-p(N+1).ck.json (the 30 plant-minute checkpoint of a
#   piece that was cut), else the Hot save;
# - WALL GUARD: a piece takes about 55 ~ 65 min of wall time; the background task is cut at 2 h. A piece starts only while the time
#   used by this run is under 45 min (45 + 70 < 115), so a run never starts a piece it cannot finish. Stops at the first WARM.
O=${1:?dir}; HOT=${2:-$O/hot.json}; T0=$(date +%s)
while :; do
  el=$(( ($(date +%s) - T0) / 60 ))
  [ $el -ge 45 ] && { echo "wall guard: ${el} min used, next piece not started $(TZ=Asia/Manila date +%H:%M)" >> $O/warm-chain.log; exit 0; }
  last=$(ls $O/warm-p*.json 2>/dev/null | grep -v '\.ck\.json' | sed 's/.*warm-p\([0-9]*\).json/\1/' | sort -n | tail -1); [ -z "$last" ] && last=0
  grep -q "WARM band" $O/warm-p$last.log 2>/dev/null && { echo "already WARM at p$last"; exit 0; }
  k=$((last+1)); in=$O/warm-p$last.json; [ $last -eq 0 ] && in=$HOT
  [ -f $O/warm-p$k.ck.json ] && [ $O/warm-p$k.ck.json -nt $in ] && { cp $O/warm-p$k.ck.json $O/warm-p$k.from-ck.json; in=$O/warm-p$k.from-ck.json; }
  echo "piece $k start $(TZ=Asia/Manila date +%H:%M) from $(basename $in)" >> $O/warm-chain.log
  node tools/startsaves/trip-hold.cjs cool $in $O/warm-p$k.json >> $O/warm-p$k.log 2>&1; rc=$?
  echo "piece $k rc=$rc end $(TZ=Asia/Manila date +%H:%M) $(tail -1 $O/warm-p$k.log | cut -c1-200)" >> $O/warm-chain.log
  [ $rc -ne 0 ] && exit $rc
  rm -f $O/warm-p$k.ck.json $O/warm-p$k.from-ck.json
  grep -q "WARM band" $O/warm-p$k.log && { echo WARM >> $O/warm-chain.log; exit 0; }
done
