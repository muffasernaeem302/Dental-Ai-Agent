# Start Frontend Server
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "frontend")
Write-Host "Starting Frontend Server on port 5173..."
npm run dev
