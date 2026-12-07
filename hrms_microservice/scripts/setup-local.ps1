$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
Push-Location $project
try {
    if (-not (Test-Path -LiteralPath '.env')) {
        $rootPassword = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
        $appPassword = [guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
        @("HRMS_MYSQL_ROOT_PASSWORD=$rootPassword", "HRMS_DB_PASSWORD=$appPassword") |
            Set-Content -LiteralPath '.env' -Encoding ascii
    }
    docker compose up -d --wait mysql
    if ($LASTEXITCODE) { throw 'MySQL did not start. Ensure Docker Desktop is running and local port 3307 is free.' }
    Write-Host 'MySQL is ready on 127.0.0.1:3307. Existing system MySQL was not changed.'
} finally { Pop-Location }
