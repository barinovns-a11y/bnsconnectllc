# Rebuilds both versions and captures pages with Edge. Needs preview.ps1 running.
param([string]$Out = "$PSScriptRoot\..\previews", [string[]]$Only)
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$prof = Join-Path $env:TEMP 'bns-edge-shots'
New-Item -ItemType Directory -Force $Out | Out-Null
$Out = (Resolve-Path $Out).Path
function Invoke-Edge([string[]]$a) { $p = Start-Process $edge -ArgumentList (@('--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', "--user-data-dir=`"$prof`"") + $a) -PassThru -WindowStyle Hidden -RedirectStandardOutput "$env:TEMP\bns-edge.txt"; if (-not $p.WaitForExit(60000)) { $p.Kill() } }
Invoke-Edge '--virtual-time-budget=20000', '--dump-dom', 'http://localhost:4173/_src/tools/build.html'
[regex]::Match((Get-Content "$env:TEMP\bns-edge.txt" -Raw), 'BUILD (OK|FAILED)[^<]*').Value
$jobs = @(
  @('home-desktop', 'http://localhost:4173/', 1440, 9400), @('home-owner-preview', 'http://localhost:4174/', 1440, 10600),
  @('home-mobile', 'http://localhost:4173/_src/tools/frame.html?h=12600&u=/', 390, 12600),
  @('home-tablet', 'http://localhost:4173/', 800, 1500),
  @('cameras-desktop', 'http://localhost:4173/services/security-cameras/', 1440, 4300),
  @('access-desktop', 'http://localhost:4174/services/access-control-video-intercom/', 1440, 4500),
  @('wifi-desktop', 'http://localhost:4173/services/wifi-access-points-rf-surveys/', 1440, 5000),
  @('cabling-desktop', 'http://localhost:4173/services/structured-cabling-certification/', 1440, 4200),
  @('fiber-desktop', 'http://localhost:4173/services/fiber-optic-installation-splicing-testing/', 1440, 4100),
  @('racks-desktop', 'http://localhost:4173/services/network-racks-mdf-idf/', 1440, 4300),
  @('partners-desktop', 'http://localhost:4173/partners/', 1440, 3900),
  @('quote-desktop', 'http://localhost:4173/request-a-quote/', 1440, 1800), @('bid-desktop', 'http://localhost:4173/send-plans/', 1440, 2000),
  @('project-draft', 'http://localhost:4174/projects/retail-buildout-aventura/', 1440, 1900),
  @('racks-mobile', 'http://localhost:4173/_src/tools/frame.html?h=6400&u=/services/network-racks-mdf-idf/', 390, 6400),
  @('bid-mobile', 'http://localhost:4173/_src/tools/frame.html?h=2900&u=/send-plans/', 390, 2900)
)
$Only = @($Only | ForEach-Object { $_ -split "," } | Where-Object { $_ })
foreach ($j in $jobs) {
  if ($Only -and $j[0] -notin $Only) { continue }
  Invoke-Edge "--screenshot=`"$Out\$($j[0]).png`"", "--window-size=$([Math]::Max(520,$j[2])),$($j[3])", '--virtual-time-budget=6000', $j[1]
  if ($j[2] -lt 520) {
    Add-Type -AssemblyName System.Drawing
    $i = [Drawing.Bitmap]::FromFile("$Out\$($j[0]).png"); $b = $i.Clone((New-Object Drawing.Rectangle 0, 0, $j[2], $i.Height), $i.PixelFormat); $i.Dispose(); $b.Save("$Out\$($j[0]).png"); $b.Dispose()
  }
}
Get-ChildItem $Out | ForEach-Object { "$($_.Name) $($_.Length)" }
