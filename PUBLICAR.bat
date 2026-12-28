@echo off
cd /d "%~dp0..\SITE-EXPRESS-FONTE"
call node montar.js
cd /d "%~dp0"
"C:\Program Files\Git\cmd\git.exe" add -A
"C:\Program Files\Git\cmd\git.exe" commit -m "Atualiza site"
"C:\Program Files\Git\cmd\git.exe" push
echo Pronto! Em 1-2 minutos o site atualiza.
pause
