#!/bin/zsh -l
# 一键启动陶艺工坊。Finder 双击本文件即可，或在终端执行 ./启动陶艺工坊.command
# Finder 打开时工作目录不一定是脚本所在目录，先切换过去，兼容中文与空格路径。

cd -- "${0:A:h}" || exit 1

URL='http://127.0.0.1:4186/'
PID=''

fail() {
  print -r -- "$1"
  read -r '?按回车键关闭窗口…'
  exit 1
}

is_running() {
  curl --noproxy '*' -fsS --max-time 1 "$URL" >/dev/null 2>&1
}

# Finder 启动的 shell 可能不包含 Homebrew 目录
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

PY_BIN=$(command -v python3)
[[ -n "$PY_BIN" ]] || fail '找不到 python3。请先在终端运行 python3 --version 确认已安装。'
[[ -f index.html ]] || fail '找不到 index.html，请把启动脚本放在陶艺工坊目录中。'

if is_running; then
  print '陶艺工坊已在运行，正在打开浏览器。'
  open "$URL"
  exit 0
fi

cleanup() {
  if [[ -n "$PID" ]]; then
    kill "$PID" 2>/dev/null
    wait "$PID" 2>/dev/null
    PID=''
  fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP

print '正在启动陶艺工坊…'
print '保持此窗口打开；按 Control+C 或关闭窗口可停止本次启动的服务。'

"$PY_BIN" -m http.server 4186 --bind 127.0.0.1 &
PID=$!

for attempt in {1..50}; do
  kill -0 "$PID" 2>/dev/null || fail '服务启动失败。若 4186 端口已被占用，请关闭占用该端口的程序后重试。'
  if is_running; then
    print -r -- "陶艺工坊已就绪：$URL"
    open "$URL" || print -r -- "浏览器未能自动打开，请手动访问 $URL"
    wait "$PID"
    exit 0
  fi
  sleep 0.2
done

fail '等待服务启动超时，请查看上方错误信息。'
