<#
  Generate (or edit) one or more images with Codex CLI, save them where asked,
  and write a sidecar JSON next to each PNG with the prompt and thread id.

  Examples
    # one image
    & codex-image.ps1 -Name cozy-cabin.png -Prompt "Generate an image: a cozy cabin ..., square format."

    # several images in one Codex turn (one file per name, in order)
    & codex-image.ps1 -Name crate-a.png,crate-b.png,crate-c.png -Prompt "Generate 3 variations of: a wooden crate ..."

    # with attached images (style reference, image to edit)
    & codex-image.ps1 -Name crate-styled.png -Ref C:\refs\style.png -Prompt "Image 1 is a style reference only ... "

    # edit an image from an earlier run (keeps that run's working folder)
    & codex-image.ps1 -Name cabin-night.png -Resume <thread id> -Prompt "Edit the image you just generated: ..."

  Prints one JSON object: exit code, thread id, seconds, Codex's reply, and per file: path, size, alpha.
#>
param(
  [Parameter(Mandatory)][string]$Prompt,
  [Parameter(Mandatory)][string[]]$Name,
  [string]$Dir = "E:\anniyan\Website\GeneratedImages",
  [string[]]$Ref = @(),
  [string]$Resume = "",
  [string]$Kind = "image",
  [switch]$NoStyle
)

$ErrorActionPreference = 'Stop'

# Codex may be missing from this session's PATH even when installed: fall back to its install folder.
$codexExe = (Get-Command codex -ErrorAction SilentlyContinue).Source
if (-not $codexExe) { $codexExe = Join-Path $env:LOCALAPPDATA 'Programs\OpenAI\Codex\bin\codex.exe' }
if (-not (Test-Path $codexExe)) { throw "Codex CLI not found on PATH or at $codexExe" }
function codex { $input | & $codexExe @args }

New-Item -ItemType Directory -Force $Dir | Out-Null
$Dir   = (Resolve-Path $Dir).Path
$paths = @($Name | ForEach-Object { Join-Path $Dir $_ })
$Ref   = @($Ref | ForEach-Object { (Resolve-Path $_).Path })

# Project style guide: appended unless empty or -NoStyle. <!-- comments --> and lines starting with '#' are ignored.
$style = ""
$styleFile = Join-Path $PSScriptRoot 'style.md'
if (-not $NoStyle -and (Test-Path $styleFile)) {
  $raw   = [regex]::Replace((Get-Content $styleFile -Raw), '(?s)<!--.*?-->', '')
  $style = (($raw -split "`r?`n") | Where-Object { $_.Trim() -and $_ -notmatch '^\s*#' }) -join "`n"
}

$save = if ($paths.Count -eq 1) {
  "Save the generated PNG to exactly this path, with exactly this file name (do not choose another name): $($paths[0]) ."
} else {
  $list = for ($i = 0; $i -lt $paths.Count; $i++) { "$($i + 1)) $($paths[$i])" }
  "Make $($paths.Count) separate images, one image generation per file, and save them to exactly these paths, in this order, with exactly these file names: " + ($list -join '  ') + " ."
}
$full = $Prompt.Trim()
if ($style) { $full += "`n`nProject style guide (apply where relevant):`n$style" }
$full += "`n`n$save Save each image exactly as generated: do not resize, crop, blend or repair edges, or otherwise post-process it, unless the request above asks for that. Keep any transparency (alpha) the image has. Do not modify any other files. When done, reply with only the saved path(s) and each image size in pixels."

$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$log   = Join-Path $env:TEMP ("codex-img-{0}-{1}.jsonl" -f [IO.Path]::GetFileNameWithoutExtension($Name[0]), $stamp)

$cargs = @('exec')
if ($Resume) { $cargs += @('resume', $Resume) }
$cargs += @('--skip-git-repo-check', '-c', 'approval_policy=never')
if (-not $Resume) { $cargs += @('--sandbox', 'workspace-write', '-C', $Dir) }
foreach ($r in $Ref) { $cargs += @('-i', $r) }
$cargs += @('--json', $full)

$sw = [Diagnostics.Stopwatch]::StartNew()
# Codex >= 0.179 reads extra prompt input from stdin until it closes: pipe an empty string so it
# starts at once. Its stderr notices must not stop the script, so relax error handling here.
$ErrorActionPreference = 'Continue'
'' | codex @cargs 2>&1 | ForEach-Object { "$_" } | Out-File $log -Encoding utf8
$exit = $LASTEXITCODE
$ErrorActionPreference = 'Stop'
$secs = [int]$sw.Elapsed.TotalSeconds

$events = @(Get-Content $log | Where-Object { $_ -like '{*' } | ForEach-Object { try { $_ | ConvertFrom-Json } catch {} })
$thread = ($events | Where-Object type -eq 'thread.started' | Select-Object -First 1).thread_id
if (-not $thread) { $thread = $Resume }
$reply  = ($events | Where-Object { $_.item.type -eq 'agent_message' } | Select-Object -Last 1).item.text
$errors = @($events | Where-Object { $_.type -in 'turn.failed', 'error' } | ForEach-Object { $_ | ConvertTo-Json -Compress -Depth 6 })

# Codex sometimes saves under a name of its own. Find the PNGs this run mentions (its reply and
# its own commands) that sit in $Dir and weren't asked for, and rename them to the missing names
# in the order mentioned. Only this run's own mentions are used, so parallel runs can't mix up.
$renamed = @()
$missing = @($paths | Where-Object { -not (Test-Path $_) })
if ($missing.Count) {
  $text = (@($events | Where-Object { $_.item.type -eq 'agent_message' } | ForEach-Object { $_.item.text }) +
           @($events | Where-Object { $_.item.type -eq 'command_execution' } | ForEach-Object { $_.item.command })) -join "`n"
  $seen = [ordered]@{}
  foreach ($m in [regex]::Matches($text, "[\w\-. ]+\.png", 'IgnoreCase')) {
    $leaf = [IO.Path]::GetFileName($m.Value.Trim())
    $cand = Join-Path $Dir $leaf
    if ((Test-Path $cand) -and ($paths -notcontains $cand) -and ($Ref -notcontains $cand) -and -not $seen.Contains($cand) -and
        (Get-Item $cand).LastWriteTime -ge (Get-Date).AddSeconds(-($secs + 5))) { $seen[$cand] = $true }
  }
  $cands = @($seen.Keys)
  if ($cands.Count -eq $missing.Count) {
    for ($i = 0; $i -lt $cands.Count; $i++) {
      Move-Item -LiteralPath $cands[$i] -Destination $missing[$i]
      $renamed += "$([IO.Path]::GetFileName($cands[$i])) -> $([IO.Path]::GetFileName($missing[$i]))"
    }
  } elseif ($cands.Count) {
    $renamed += "NOT renamed, counts differ: missing $($missing.Count), found " + ($cands -join ', ')
  }
}

Add-Type -AssemblyName System.Drawing
$codexVer = (codex --version 2>$null) -join ''
$files = foreach ($p in $paths) {
  if (-not (Test-Path $p)) { [pscustomobject]@{ path = $p; exists = $false }; continue }
  $img = [System.Drawing.Image]::FromFile($p)
  try { $w = $img.Width; $h = $img.Height; $alpha = [System.Drawing.Image]::IsAlphaPixelFormat($img.PixelFormat) } finally { $img.Dispose() }
  $item = Get-Item $p
  $sidecar = [ordered]@{
    file          = $item.Name
    kind          = $Kind
    prompt        = $Prompt.Trim()
    styleGuide    = $style
    fullPrompt    = $full
    references    = $Ref
    thread        = $thread
    resumedFrom   = $Resume
    width         = $w
    height        = $h
    hasAlpha      = $alpha
    bytes         = $item.Length
    created       = (Get-Date).ToString('s')
    seconds       = $secs
    codexVersion  = $codexVer
    codexReply    = $reply
  }
  $sidecar | ConvertTo-Json -Depth 4 | Set-Content ([IO.Path]::ChangeExtension($p, '.json')) -Encoding utf8
  [pscustomobject]@{ path = $p; exists = $true; width = $w; height = $h; hasAlpha = $alpha; bytes = $item.Length }
}

[ordered]@{ exit = $exit; thread = $thread; seconds = $secs; log = $log; reply = $reply; renamed = $renamed; errors = $errors; files = @($files) } |
  ConvertTo-Json -Depth 4
