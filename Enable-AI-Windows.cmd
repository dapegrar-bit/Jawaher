@echo off
cd /d "%~dp0"
if not exist .env (echo Run Start-Windows.cmd first. & pause & exit /b 1)
docker compose --profile ai up -d ollama || goto fail
docker compose exec -T ollama ollama pull qwen2.5:3b || goto fail
powershell -NoProfile -Command "$p=(Resolve-Path '.env').Path; $t=[IO.File]::ReadAllText($p); $t=[regex]::Replace($t,'(?m)^ASSISTANT_MODEL=.*(?:\r?\n|$)',''); [IO.File]::WriteAllText($p,$t.TrimEnd()+[Environment]::NewLine+'ASSISTANT_MODEL=qwen2.5:3b'+[Environment]::NewLine)" || goto fail
docker compose up -d api web || goto fail
echo Local AI model enabled.
pause
exit /b 0
:fail
echo Could not enable the model. Review the message above.
pause
exit /b 1
