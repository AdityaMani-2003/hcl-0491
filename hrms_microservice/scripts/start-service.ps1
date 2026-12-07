param(
    [Parameter(Mandatory)]
    [ValidateSet('registry','gateway','attendance','payroll')]
    [string] $Service
)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$modules = @{registry='hrmseurekaserver'; gateway='hrmsapigateway'; attendance='HrmsDatabase'; payroll='hrmsPayroll'}
if ($Service -in 'attendance','payroll' -and -not $env:HRMS_DB_PASSWORD) {
    $file = Join-Path $project '.env'
    if (-not (Test-Path -LiteralPath $file)) { throw 'Run scripts/setup-local.ps1 first.' }
    $line = Get-Content -LiteralPath $file | Where-Object { $_ -match '^HRMS_DB_PASSWORD=' } | Select-Object -First 1
    if (-not $line) { throw 'HRMS_DB_PASSWORD is missing in .env.' }
    $env:HRMS_DB_PASSWORD = $line.Substring('HRMS_DB_PASSWORD='.Length)
}
if ($Service -eq 'attendance' -and -not $env:HRMS_ATTENDANCE_JDBC_URL) {
    $env:HRMS_ATTENDANCE_JDBC_URL = 'jdbc:mysql://127.0.0.1:3307/abeshclhrms?sslMode=DISABLED&allowPublicKeyRetrieval=true&connectionTimeZone=Asia/Kolkata'
}
if ($Service -eq 'payroll' -and -not $env:HRMS_PAYROLL_JDBC_URL) {
    $env:HRMS_PAYROLL_JDBC_URL = 'jdbc:mysql://127.0.0.1:3307/hrms_payroll?sslMode=DISABLED&allowPublicKeyRetrieval=true&connectionTimeZone=Asia/Kolkata'
}
Push-Location (Join-Path $project $modules[$Service])
try {
    & .\mvnw.cmd spring-boot:run
    if ($LASTEXITCODE) { throw "$Service exited with code $LASTEXITCODE" }
} finally { Pop-Location }
