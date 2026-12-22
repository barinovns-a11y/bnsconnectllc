# Local preview without Node. Serves localhost only.
#   http://localhost:4173/            public version
#   http://localhost:4174/            owner preview (drafts and photo requests)
#   http://localhost:4173/_src/tools/build.html   rebuilds both
# The form endpoint here is a stand-in: it validates nothing and sends no email.
$root = Split-Path $PSScriptRoot -Parent
foreach ($d in 'dist', 'dist-preview') {
  New-Item -ItemType Directory -Force "$root\$d" | Out-Null
  Copy-Item "$root\static\*" "$root\$d" -Recurse -Force
}
$mime = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css'; '.js'='text/javascript'; '.mjs'='text/javascript'; '.json'='application/json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.svg'='image/svg+xml'; '.xml'='application/xml'; '.txt'='text/plain'; '.yml'='text/yaml' }
$l = New-Object Net.HttpListener
$l.Prefixes.Add('http://localhost:4173/'); $l.Prefixes.Add('http://localhost:4174/'); $l.Start()
Write-Output 'Preview: http://localhost:4173/ (public) and http://localhost:4174/ (owner preview)'
while ($l.IsListening) {
  $c = $l.GetContext(); $q = $c.Request; $r = $c.Response
  try {
    $p = [Uri]::UnescapeDataString($q.Url.AbsolutePath)
    $site = if ($q.Url.Port -eq 4174) { 'dist-preview' } else { 'dist' }
    $r.Headers.Add('Cache-Control', 'no-store')
    if ($p -like '*..*') { $r.StatusCode = 400 }
    elseif ($p -eq '/_write' -and $q.HttpMethod -eq 'POST') {
      if ($q.Headers['Origin'] -ne 'http://localhost:4173' -or $q.QueryString['dir'] -notin 'dist', 'dist-preview' -or $q.QueryString['path'] -like '*..*') { $r.StatusCode = 403 }
      else {
        $f = Join-Path "$root\$($q.QueryString['dir'])" $q.QueryString['path']
        New-Item -ItemType Directory -Force (Split-Path $f) | Out-Null
        $s = [IO.File]::Create($f); $q.InputStream.CopyTo($s); $s.Close()
        Copy-Item "$root\static\site.css", "$root\static\site.js" "$root\$($q.QueryString['dir'])" -Force
      }
    }
    elseif ($p.TrimEnd('/') -eq '/api/inquiry') {
      $m = New-Object IO.MemoryStream; $q.InputStream.CopyTo($m)
      $r.ContentType = 'application/json'
      if ($env:PREVIEW_FAIL -or (Test-Path "$PSScriptRoot\fail.flag")) { $r.StatusCode = 502; $t = '{"error":"delivery"}' } else { $t = '{"ref":"BNS-LOCALTEST"}' }
      $b = [Text.Encoding]::UTF8.GetBytes($t); $r.OutputStream.Write($b, 0, $b.Length)
    }
    else {
      $f = if ($p.StartsWith('/_src/')) { Join-Path $root $p.Substring(6) } else { Join-Path "$root\$site" $p }
      if (Test-Path -LiteralPath $f -PathType Container) { $f = Join-Path $f 'index.html' }
      if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { $r.StatusCode = 404; $f = "$root\$site\404.html" }
      if (Test-Path -LiteralPath $f) {
        $b = [IO.File]::ReadAllBytes($f); $r.ContentType = $mime[[IO.Path]::GetExtension($f)]
        $r.ContentLength64 = $b.Length; $r.OutputStream.Write($b, 0, $b.Length)
      }
    }
  } catch { try { $r.StatusCode = 500 } catch {} }
  try { $r.Close() } catch {}
}
