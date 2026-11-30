@echo off
title THE ASTROLISH - Local Website Server
cd /d "%~dp0"
echo ====================================================================
echo   THE ASTROLISH - DICH VU GIAI MA BAN DO SAO FLIPBOOK (LOCAL)
echo ====================================================================
echo [+] Dang khoi dong Server tai http://localhost:3000 ...
echo [+] Trinh duyet se tu dong mo ngay khi Server san sang.
echo [+] Nhan Ctrl + C de dung Server.
echo.
"C:\Program Files\nodejs\node.exe" "src\server.js" --open
pause
