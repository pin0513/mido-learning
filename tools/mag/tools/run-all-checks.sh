#!/usr/bin/env bash
# run-all-checks.sh：重建 → mag-check → 截圖對比 → 原版驗證腳本 → 通用驗證 → 暫存＋冒煙。全部只寫 engine-shared/ 底下，不 push、不碰 repo。
# 用法：bash tools/run-all-checks.sh      （約 8–10 分鐘；結果在 CHECK-SUMMARY.txt）
set -u
cd "$(dirname "$0")/.."
LOG=CHECK-SUMMARY.txt; : > $LOG
say() { echo "$@" | tee -a $LOG; }
PORT=${PORT:-8793}
python3 -m http.server $PORT --bind 127.0.0.1 > /tmp/mag-srv-$PORT.log 2>&1 & SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
say "== 1 重建（$(date '+%F %T')）"
python3 tools/build-article.py --content rebuilt/buffett/content.json --out-dir rebuilt/buffett --config rebuilt/buffett/article.config.json | tee -a $LOG
python3 tools/build-article.py --content rebuilt/pokemon/content.json --out-dir rebuilt/pokemon --config rebuilt/pokemon/article.config.json | tee -a $LOG
python3 tools/build-article.py --content rebuilt/buffett-in-blog/content.json --out-dir rebuilt/buffett-in-blog --config rebuilt/buffett-in-blog/article.config.json | tee -a $LOG
python3 tools/build-article.py --content templates/new-article/content.json --out-dir rebuilt/_template-test --no-dev | tee -a $LOG
say "== 2 mag-check"
{ for a in buffett buffett-in-blog; do node tools/mag-check/check.js rebuilt/$a/content.json | tail -2; done
  node tools/mag-check/check.js rebuilt/pokemon/content.json --kids | tail -2
  node tools/mag-check/check.js templates/new-article/content.json --kids | tail -2
  echo "-- 反向測試（故意壞掉的檔，應該 6 個錯誤、3 個警告、結束碼 1）"; node tools/mag-check/check.js tools/mag-check/test/broken.json > /tmp/mag-broken.log 2>&1; RC=$?; tail -1 /tmp/mag-broken.log; echo "exit=$RC"; } 2>&1 | tee -a $LOG
say "== 3 截圖對比（原版 vs 重建）"
node tools/compare.js > /tmp/mag-compare.log 2>&1; python3 tools/compare-diff.py > /tmp/mag-compare-diff.log 2>&1; tail -n +3 /tmp/mag-compare-diff.log >> $LOG
say "== 4 原版驗證腳本（逐字沿用，只改檔名）跑在重建版上"
node rebuilt/pokemon/tools/legacy-verify.js > /tmp/mag-v1.log 2>&1; say "pokemon legacy-verify: $(tail -2 /tmp/mag-v1.log | head -1)"
node rebuilt/buffett/tools/legacy-verify.js http://127.0.0.1:$PORT/rebuilt/buffett/index.html > /tmp/mag-v2.log 2>&1; say "buffett legacy-verify: 報告 $(wc -l < rebuilt/buffett/VERIFY-LEGACY-RESULT.txt) 行；版面檢查非 0 項的行數：$(grep -c '版面檢查 [1-9]' rebuilt/buffett/VERIFY-LEGACY-RESULT.txt)；出現「錯」：$(grep -c '出現「錯」：[^無]' rebuilt/buffett/VERIFY-LEGACY-RESULT.txt)"
say "== 5 通用驗證 verify-article"
node tools/verify-article.js --html rebuilt/pokemon/pokemon.html --content rebuilt/pokemon/content.json --out rebuilt/pokemon/shots --result rebuilt/pokemon/VERIFY-RESULT.txt > /tmp/mag-v3.log 2>&1; say "pokemon(kids): $(tail -2 /tmp/mag-v3.log | head -1)"
node tools/verify-article.js --profile reader --html rebuilt/buffett/buffett.html --content rebuilt/buffett/content.json --out rebuilt/buffett/shots --result rebuilt/buffett/VERIFY-RESULT.txt > /tmp/mag-v4.log 2>&1; say "buffett(classic, reader): $(tail -2 /tmp/mag-v4.log | head -1)"
node tools/verify-article.js --profile reader --html rebuilt/buffett-in-blog/buffett.html --content rebuilt/buffett-in-blog/content.json --out rebuilt/buffett-in-blog/shots --result rebuilt/buffett-in-blog/VERIFY-RESULT.txt > /tmp/mag-v5.log 2>&1; say "buffett(blog 主題, reader): $(tail -2 /tmp/mag-v5.log | head -1)"
node tools/verify-article.js --html rebuilt/_template-test/example.html --content templates/new-article/content.json --out rebuilt/_template-test/shots --result rebuilt/_template-test/VERIFY-RESULT.txt > /tmp/mag-v6.log 2>&1; say "新文章範本(kids): $(tail -2 /tmp/mag-v6.log | head -1)"
say "== 6 暫存成 repo 樣子＋冒煙"
rm -rf repo-stage; python3 tools/stage-for-repo.py --out repo-stage --article buffett=rebuilt/buffett/content.json,rebuilt/buffett/article.config.repo.json --article pokemon=rebuilt/pokemon/content.json,rebuilt/pokemon/article.config.json | tail -1 | tee -a $LOG
python3 tools/serve-staged.py repo-stage/frontend/public $((PORT+1)) > /tmp/mag-srv-stage.log 2>&1 & echo $! > /tmp/mag-srv-stage.pid; sleep 1
node tools/smoke-staged.js http://127.0.0.1:$((PORT+1)) buffett pokemon:Huninn > repo-stage/SMOKE-RESULT.txt 2>&1; say "staged smoke: $(tail -1 repo-stage/SMOKE-RESULT.txt)"
kill $(cat /tmp/mag-srv-stage.pid) 2>/dev/null
say "完成（$(date '+%F %T')）"
