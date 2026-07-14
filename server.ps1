$port = 8080

# Find the active local IPv4 address (excluding loopback)
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { 
    $_.IPAddress -notlike "127.0.0.1" -and 
    $_.IPAddress -notlike "169.254.*" -and 
    $_.InterfaceAlias -notlike "*Loopback*" 
} | Select-Object -First 1).IPAddress

if (-not $ip) {
    $ip = "127.0.0.1"
}

# Bind raw TcpListener to all network interfaces on port 8080
# Using sockets bypasses the http.sys registration which requires Administrator privileges on Windows
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $port)
$listener.Start()

Clear-Host
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "            Playground WebAR Server Spuštěn           " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Tento server běží na vašem PC a sdílí hřiště do sítě." -ForegroundColor Gray
Write-Host ""
Write-Host "  1. Adresa pro tento počítač:" -ForegroundColor White
Write-Host "     http://localhost:$port" -ForegroundColor Yellow
Write-Host ""
Write-Host "  2. Adresa pro mobilní telefony a tablety na stejné Wi-Fi:" -ForegroundColor White
Write-Host "     http://$($ip):$port" -ForegroundColor Yellow
Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Pro vypnutí serveru zavřete toto okno příkazového řádku." -ForegroundColor Gray
Write-Host ""
Write-Host "  Otevírám prohlížeč na PC..." -ForegroundColor DarkGray

# Open default web browser with local IP query parameter for QR code generation
Start-Process "http://localhost:$port/index.html?ip=$ip"

$buffer = New-Object Byte[] 8192

# Main server loop
while ($true) {
    try {
        $client = $listener.AcceptTcpClient()
        $stream = $client.GetStream()
        
        # Read the incoming HTTP request header
        $bytesRead = $stream.Read($buffer, 0, $buffer.Length)
        if ($bytesRead -gt 0) {
            $requestStr = [System.Text.Encoding]::UTF8.GetString($buffer, 0, $bytesRead)
            $firstLine = $requestStr.Split("`n")[0]
            
            # Match GET request for files
            if ($firstLine -match "GET\s+([^\s\?]+)(?:\?[^\s]*)?\s+HTTP") {
                $rawPath = $Matches[1]
                if ($rawPath -eq "/") { $rawPath = "/index.html" }
                
                # Convert URL path to local file system path and decode url-encoded characters
                $urlPath = [System.Uri]::UnescapeDataString($rawPath)
                $filePath = Join-Path $PSScriptRoot $urlPath.Replace("/", "\")
                
                # Check if file exists and is a leaf file (not a folder)
                if (Test-Path $filePath -PathType Leaf) {
                    $fileBytes = [System.IO.File]::ReadAllBytes($filePath)
                    $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                    
                    # Set accurate mime-types (critical for 3D/AR models on mobile browsers)
                    $mime = "application/octet-stream"
                    if ($ext -eq ".html") { $mime = "text/html; charset=utf-8" }
                    elseif ($ext -eq ".css") { $mime = "text/css" }
                    elseif ($ext -eq ".js") { $mime = "application/javascript" }
                    elseif ($ext -eq ".glb") { $mime = "model/gltf-binary" }
                    elseif ($ext -eq ".usdz") { $mime = "model/vnd.usdz+zip" } # Critical for Apple AR Quick Look
                    elseif ($ext -eq ".png") { $mime = "image/png" }
                    elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $mime = "image/jpeg" }
                    elseif ($ext -eq ".svg") { $mime = "image/svg+xml" }
                    elseif ($ext -eq ".json") { $mime = "application/json" }
                    
                    $headers = "HTTP/1.1 200 OK`r`n" +
                               "Content-Type: $mime`r`n" +
                               "Content-Length: $($fileBytes.Length)`r`n" +
                               "Access-Control-Allow-Origin: *`r`n" +
                               "Connection: close`r`n`r`n"
                               
                    $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($headers)
                    $stream.Write($headerBytes, 0, $headerBytes.Length)
                    $stream.Write($fileBytes, 0, $fileBytes.Length)
                } else {
                    # 404 Response
                    $headers = "HTTP/1.1 404 Not Found`r`n" +
                               "Content-Length: 0`r`n" +
                               "Connection: close`r`n`r`n"
                    $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($headers)
                    $stream.Write($headerBytes, 0, $headerBytes.Length)
                }
            }
        }
        $stream.Close()
        $client.Close()
    } catch {
        # Prevent server crash if connection drops mid-transfer
    }
}
