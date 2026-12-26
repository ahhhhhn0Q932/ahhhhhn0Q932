#!/usr/bin/env bash
# 在手机上本地预览网站（自动绕开 /sdcard 不支持原生模块的问题）
# 用法：bash scripts/local-dev.sh
# 启动后用手机浏览器打开 http://localhost:4321/ahhhhhn0Q932/
set -e
SRC="$(cd "$(dirname "$0")/.." && pwd)"
BUILD="/tmp/ahhhhhn-homepage-preview"

mkdir -p "$BUILD"
cp -r "$SRC/src" "$SRC/public" "$SRC/scripts" "$SRC/package.json" "$SRC/astro.config.mjs" "$SRC/tsconfig.json" "$BUILD/" 2>/dev/null || true

cd "$BUILD"
if [ ! -d node_modules/astro ]; then
  echo "首次预览正在安装依赖到 $BUILD ..."
  npm install --no-audit --no-fund
fi

echo "预览启动中：http://localhost:4321/ahhhhhn0Q932/  (按 Ctrl+C 停止)"
npx astro dev --host 0.0.0.0 --port 4321
