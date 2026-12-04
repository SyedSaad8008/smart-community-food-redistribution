param(
    [int]$Port = 8000
)

$ErrorActionPreference = 'Stop'
$RootDir = Split-Path -Parent $PSScriptRoot
$DistDir = Join-Path $RootDir 'dist'
$StandaloneFile = Join-Path $RootDir 'standalone\index.html'

if (-not (Test-Path (Join-Path $DistDir 'index.html'))) {
    Write-Host "ERROR: Built frontend not found in $DistDir" -ForegroundColor Red
    exit 1
}

$MimeTypes = @{
    '.html' = 'text/html; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.svg'  = 'image/svg+xml'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
    '.ico'  = 'image/x-icon'
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://127.0.0.1:$Port/")
$Listener.Start()

Write-Host "============================================================" -ForegroundColor Green
Write-Host " Smart Community - Zero-Install Local Server" -ForegroundColor Green
Write-Host " Running at: http://127.0.0.1:$Port" -ForegroundColor Cyan
Write-Host " Press Ctrl+C or run stop.bat to stop the server." -ForegroundColor Gray
Write-Host "============================================================" -ForegroundColor Green

try {
    while ($Listener.IsListening) {
        $Context = $Listener.GetContext()
        $Request = $Context.Request
        $Response = $Context.Response

        $RelPath = $Request.Url.AbsolutePath.TrimStart('/')
        if ([string]::IsNullOrWhiteSpace($RelPath)) {
            $RelPath = 'index.html'
        }

        $SafeRel = $RelPath -replace '/', [IO.Path]::DirectorySeparatorChar
        $FilePath = Join-Path $DistDir $SafeRel
        if (-not (Test-Path $FilePath -PathType Leaf)) {
            $FilePath = Join-Path $DistDir 'index.html'
        }

        $Ext = [IO.Path]::GetExtension($FilePath).ToLowerInvariant()
        $ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { 'application/octet-stream' }

        $Bytes = [IO.File]::ReadAllBytes($FilePath)
        $Response.StatusCode = 200
        $Response.ContentType = $ContentType
        $Response.ContentLength64 = $Bytes.Length
        $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
        $Response.OutputStream.Close()
    }
}
finally {
    if ($Listener.IsListening) {
        $Listener.Stop()
    }
    $Listener.Close()
}
