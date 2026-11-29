@echo off
cd /d "%~dp0"
docker info >nul 2>&1 || (echo Start Docker Desktop first. & pause & exit /b 1)
if not exist .env powershell -NoProfile -Command "$r=[Security.Cryptography.RandomNumberGenerator]::Create(); $b=New-Object byte[] 32; $r.GetBytes($b); [IO.File]::WriteAllText('.env','POSTGRES_PASSWORD='+[BitConverter]::ToString($b).Replace('-',''))"
if not exist .env goto fail
docker compose build || goto fail
docker compose run --rm migrate || goto fail
docker compose up -d db redis api web || goto fail
start "" http://localhost:3000
exit /b 0
:fail
echo Startup failed. Review the output above.
pause
exit /b 1
