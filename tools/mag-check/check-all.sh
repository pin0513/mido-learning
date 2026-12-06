#!/usr/bin/env bash
# 文章資料沒過，就不能進 Docker image，也不能上線。
# 在 deploy-frontend.yml 的 docker build 之前、以及 frontend-image-smoke.yml 裡執行。
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -d node_modules/ajv ]]; then
  npm ci
fi

echo "broken.json 必須失敗"
if node check.js test/broken.json > /tmp/mag-check-broken.txt; then
  echo "broken.json 竟然通過，檢查程式壞了"
  exit 1
fi
grep -q "6 個錯誤、3 個警告" /tmp/mag-check-broken.txt || {
  echo "broken.json 擋下來的數量變了（預期 6 個錯誤、3 個警告）"
  cat /tmp/mag-check-broken.txt
  exit 1
}
echo "broken.json 有擋下來"

root="$(cd ../.. && pwd)/frontend/public/mag"
shopt -s nullglob
found=0
for f in "$root"/*/content.json; do
  found=1
  slug="$(basename "$(dirname "$f")")"
  args=()
  side="$(dirname "$f")/mag-check.json"
  if [[ -f "$side" ]]; then
    mapfile -t extra < <(node -e '
      const s = require(process.argv[1]);
      if (s.kids) console.log("--kids");
      if (s.forbid) console.log("--forbid=" + s.forbid);
    ' "$side")
    args+=("${extra[@]}")
  fi
  echo "check ${slug} ${args[*]:-}"
  node check.js "${args[@]}" "$f"
done
[[ "$found" == 1 ]] || { echo "找不到 content.json"; exit 1; }
echo "mag-check 全部通過"
