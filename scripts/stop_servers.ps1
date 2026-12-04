$ports = @(8000, 5173)
$killed = @()

foreach ($p in $ports) {
    $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
    foreach ($c in $conns) {
        if ($c.OwningProcess -gt 4 -and ($killed -notcontains $c.OwningProcess)) {
            try {
                Stop-Process -Id $c.OwningProcess -Force -ErrorAction Stop
                $killed += $c.OwningProcess
                Write-Host "[OK] Stopped process PID $($c.OwningProcess) on port $p" -ForegroundColor Green
            }
            catch {
                Write-Host "[WARN] Could not stop PID $($c.OwningProcess)" -ForegroundColor Yellow
            }
        }
    }
}

$procPatterns = @('local_server\.ps1', 'backend\.main:app')
$allProcs = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue
foreach ($proc in $allProcs) {
    if ($proc.ProcessId -eq $PID -or -not $proc.CommandLine) { continue }
    foreach ($pat in $procPatterns) {
        if ($proc.CommandLine -match $pat -and ($killed -notcontains $proc.ProcessId)) {
            try {
                Stop-Process -Id $proc.ProcessId -Force -ErrorAction Stop
                $killed += $proc.ProcessId
                Write-Host "[OK] Stopped Smart Community server PID $($proc.ProcessId)" -ForegroundColor Green
            }
            catch { }
        }
    }
}

if ($killed.Count -eq 0) {
    Write-Host "[INFO] No active Smart Community server processes found on ports 8000 or 5173." -ForegroundColor Cyan
}
