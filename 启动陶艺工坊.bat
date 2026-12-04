@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

REM 一键启动陶艺工坊（Windows）。双击本文件即可。
REM 切换到脚本所在目录，兼容中文与空格路径。
cd /d "%~dp0"

set "URL=http://127.0.0.1:4186/"
set "PORT=4186"

if not exist "index.html" (
  echo 找不到 index.html，请把启动脚本放在陶艺工坊目录中。
  pause
  exit /b 1
)

REM 已有服务在跑就直接打开浏览器
powershell -NoProfile -Command "try { Invoke-WebRequest -Uri '%URL%' -UseBasicParsing -TimeoutSec 1 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1
if not errorlevel 1 (
  echo 陶艺工坊已在运行，正在打开浏览器。
  start "" "%URL%"
  exit /b 0
)

REM 依次尝试 py 启动器、python、python3
set "PY_CMD="
where py >nul 2>&1 && set "PY_CMD=py -3"
if not defined PY_CMD (
  where python >nul 2>&1 && set "PY_CMD=python"
)
if not defined PY_CMD (
  where python3 >nul 2>&1 && set "PY_CMD=python3"
)
if not defined PY_CMD (
  echo 找不到 Python。请先安装 Python 3 后重试：https://www.python.org/downloads/
  pause
  exit /b 1
)

echo 正在启动陶艺工坊…
echo 保持此窗口打开；关闭窗口或按 Control+C 可停止本次启动的服务。
echo.

REM 延迟打开浏览器，等待服务就绪
start "" /b powershell -NoProfile -Command "Start-Sleep -Milliseconds 1200; Start-Process '%URL%'" >nul 2>&1

%PY_CMD% -m http.server %PORT% --bind 127.0.0.1

echo.
echo 服务已停止。
pause
