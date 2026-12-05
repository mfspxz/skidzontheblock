param([int]$Port = 8080, [string]$Root = $PSScriptRoot)

$listener = New-Object System.Net.HttpListener
$prefix = "http://127.0.0.1:$Port/"
$listener.Prefixes.Add($prefix)
$listener.Start()
$rootPath = [IO.Path]::GetFullPath($Root)
$mime = @{
    ".html" = "text/html; charset=utf-8"
    ".css" = "text/css; charset=utf-8"
    ".js" = "text/javascript; charset=utf-8"
    ".json" = "application/json; charset=utf-8"
    ".png" = "image/png"
    ".svg" = "image/svg+xml"
    ".jpg" = "image/jpeg"
    ".wav" = "audio/wav"
}
Write-Output "Serving $rootPath at $prefix"
while ($listener.IsListening) {
    $context = $listener.GetContext()
    try {
        $relative = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart('/')
        if ([string]::IsNullOrWhiteSpace($relative)) { $relative = "index.html" }
        $candidate = [IO.Path]::GetFullPath((Join-Path $rootPath $relative))
        if (-not $candidate.StartsWith($rootPath, [StringComparison]::OrdinalIgnoreCase)) {
            $context.Response.StatusCode = 403
            $bytes = [Text.Encoding]::UTF8.GetBytes("Forbidden")
        } elseif (Test-Path $candidate -PathType Leaf) {
            $context.Response.StatusCode = 200
            $extension = [IO.Path]::GetExtension($candidate).ToLowerInvariant()
            if ($mime.ContainsKey($extension)) { $context.Response.ContentType = $mime[$extension] }
            $bytes = [IO.File]::ReadAllBytes($candidate)
        } else {
            $context.Response.StatusCode = 404
            $bytes = [Text.Encoding]::UTF8.GetBytes("Not found")
        }
        $context.Response.ContentLength64 = $bytes.Length
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } catch {
        $context.Response.StatusCode = 500
    } finally {
        $context.Response.OutputStream.Close()
        $context.Response.Close()
    }
}
