@echo off
setlocal
chcp 65001 >nul
echo 正在打包练秋湖小镇标准版...
node "%~dp0tools\build-static.cjs"
set "result=%errorlevel%"
if "%result%"=="0" (
  echo 打包完成。请上传 "%~dp0dist\lianqiu.zip"
  echo 如需上传文件夹，请选择 "%~dp0dist\lianqiu" 中的全部内容。
) else (
  echo 打包失败。请查看上方错误，确认已安装 Node.js、Git 和 tar.exe。
)
if /i not "%~1"=="--no-pause" pause
exit /b %result%
