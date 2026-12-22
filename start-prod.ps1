$ErrorActionPreference="Stop"
$root=Split-Path -Parent $MyInvocation.MyCommand.Path
$py="$root\backend\.venv\Scripts\python.exe"

if(-not(Test-Path $py)){
    Write-Host "Run .\setup.ps1 first." -ForegroundColor Red
    exit 1
}

Write-Host "Building the website (this makes it much faster than the dev server)..." -ForegroundColor Cyan
Push-Location "$root\frontend"
npm install
if($LASTEXITCODE -ne 0){Pop-Location; Write-Host "npm install failed." -ForegroundColor Red; exit 1}
npm run build
if($LASTEXITCODE -ne 0){Pop-Location; Write-Host "The build failed." -ForegroundColor Red; exit 1}
Pop-Location

docker compose -f "$root\docker-compose.yml" up -d db redis
if($LASTEXITCODE -ne 0){
    Write-Host "Docker could not start Postgres and Redis. Open Docker Desktop, wait for 'Engine running', and try again." -ForegroundColor Red
    exit 1
}

function Launch($title,$dir,$command){
    $full="`$host.UI.RawUI.WindowTitle='$title'; Set-Location '$dir'; $command"
    Start-Process powershell -ArgumentList "-NoExit","-Command",$full
}

Launch "earlycue api" "$root\backend" "& '$py' -m uvicorn app.main:api --host 127.0.0.1 --port 8000"
Launch "earlycue worker" "$root\backend" "& '$py' -m celery -A app.celery_app:celery worker --loglevel=info --pool=solo"
Launch "earlycue beat" "$root\backend" "& '$py' -m celery -A app.celery_app:celery beat --loglevel=info"

Write-Host "Started the api, worker and beat. The website is served by the API itself." -ForegroundColor Green
Write-Host "Open http://localhost:8000"
Write-Host "For Google sign-in, add http://localhost:8000 under Authorized JavaScript origins in the Google console."
Start-Sleep -Seconds 6
Start-Process "http://localhost:8000"
