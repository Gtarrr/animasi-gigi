@echo off
title DentaSphere 3D - Local Server
echo ========================================================
echo   Menjalankan DentaSphere 3D (Edukasi Kesehatan Gigi)
echo ========================================================
echo.
echo Membuka browser di http://localhost:8080 ...
start http://localhost:8080
python -m http.server 8080
pause

