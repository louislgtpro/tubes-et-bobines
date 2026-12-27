# Installs or updates Tubes & Bobines on Windows 10 and 11:
#   irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
# Options, as environment variables: TUBES_SOURCE (archive to install, address or file), TUBES_KEEP_PATH (leave the Path alone).
# ASCII only: Windows PowerShell misreads anything else in a script file.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue' # the progress bar slows downloads down a lot
  [Console]::OutputEncoding = [Text.Encoding]::UTF8
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

  $repo = 'https://github.com/louislgtpro/tubes-et-bobines'
  $source = if ($env:TUBES_SOURCE) { $env:TUBES_SOURCE } else { "$repo/releases/latest/download/tubes-et-bobines.tar.gz" }
  $dir = Join-Path $env:LOCALAPPDATA 'tubes-et-bobines'
  $bin = Join-Path $dir 'bin'
  $env:PATH += ";$env:USERPROFILE\.bun\bin"
  $interactive = [Environment]::UserInteractive -and -not [Console]::IsInputRedirected -and -not $env:TUBES_UPDATE

  function Has($name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }
  function Ok($text) { Write-Host "  $([char]0x2713) " -ForegroundColor Green -NoNewline; Write-Host $text }
  function Step($label, [scriptblock]$work) {
    Write-Host "  $([char]0x25D0) $label" -ForegroundColor Yellow -NoNewline
    try { & $work } catch { Write-Host ''; throw "$label failed, nothing was changed. $_" }
    Write-Host "`r" -NoNewline
    Ok $label
  }

  if (-not $env:TUBES_UPDATE) {
    $logo = @(
      "''#'' #   # #'''. #'''' .''''       .''.",
      "  #   #   # #...' #...  '...        '.'",
      "  #   #   # #   # #         #       # '.'",
      "  '    '''  ''''  ''''' ''''         '' '",
      "#'''. .'''. #'''.  '#'  #   # #'''' .''''",
      "#...' #   # #...'   #   #'. # #...  '...",
      "#   # #   # #   #   #   #  '# #         #",
      "''''   '''  ''''   '''  '   ' ''''' ''''"
    )
    Write-Host ''
    for ($i = 0; $i -lt 8; $i++) {
      $line = $logo[$i].Replace('#', [string][char]0x2588).Replace("'", [string][char]0x2580).Replace('.', [string][char]0x2584)
      Write-Host "  $line" -ForegroundColor $(if ($i -lt 4) { 'Yellow' } else { 'Red' })
    }
    Write-Host "  $([string][char]0x2501 * 41)" -ForegroundColor Cyan
    Write-Host "  The music, film and TV quiz for your living room`n" -ForegroundColor DarkGray
    Write-Host "  The game     $dir"
    Write-Host '  The command  tubes'
    if (-not (Has bun)) { Write-Host '  Bun          the free program that runs the game (https://bun.sh)' }
    if ($interactive) { $null = Read-Host "`n  Enter to install, Ctrl+C to cancel" }
    Write-Host ''
  }

  if (-not (Has bun)) { Step 'Bun' { powershell -NoProfile -ExecutionPolicy Bypass -Command 'irm https://bun.sh/install.ps1 | iex' | Out-Null } }
  if (-not (Has bun)) { throw 'Bun could not be installed. Follow https://bun.sh, then try again.' }

  $archive = Join-Path ([IO.Path]::GetTempPath()) "tubes-$([guid]::NewGuid()).tar.gz"
  $new = Join-Path $dir 'app.new'
  try {
    Step 'Download' { if ($source -match '^https?://') { Invoke-WebRequest -UseBasicParsing -Uri $source -OutFile $archive } else { Copy-Item $source $archive } }
    # Unpacked next to the current version and started once, so that a broken download never replaces a working game.
    Step 'Check' {
      if (Test-Path $new) { Remove-Item $new -Recurse -Force }
      $null = New-Item $new -ItemType Directory -Force
      & "$env:SystemRoot\System32\tar.exe" -xzf $archive -C $new
      if ($LASTEXITCODE) { throw 'The archive could not be opened.' }
      $script:version = & bun (Join-Path $new 'tubes.js') version
      if ($LASTEXITCODE) { throw 'The new version does not start.' }
    }
  } catch {
    if (Test-Path $new) { Remove-Item $new -Recurse -Force }
    throw
  } finally {
    if (Test-Path $archive) { Remove-Item $archive -Force }
  }
  # The past games live in $dir, outside of the folder that is replaced.
  Step 'Installation' {
    $app = Join-Path $dir 'app'; $old = Join-Path $dir 'app.old'
    if (Test-Path $old) { Remove-Item $old -Recurse -Force }
    if (Test-Path $app) { Move-Item $app $old }
    try { Move-Item $new $app } catch { if (Test-Path $old) { Move-Item $old $app }; throw }
    if (Test-Path $old) { Remove-Item $old -Recurse -Force -ErrorAction SilentlyContinue }
    $null = New-Item $bin -ItemType Directory -Force
    # One line: Windows reads a .cmd file while it runs, and an update rewrites this one.
    Set-Content (Join-Path $bin 'tubes.cmd') '@setlocal & chcp 65001 >nul & set "TUBES_HOME=%LOCALAPPDATA%\tubes-et-bobines" & set "PATH=%PATH%;%USERPROFILE%\.bun\bin" & bun "%LOCALAPPDATA%\tubes-et-bobines\app\tubes.js" %*' -Encoding Ascii
  }
  if ($env:TUBES_UPDATE) { return }

  Ok "Tubes & Bobines $script:version"
  foreach ($tool in @(@('ffmpeg', 'for film and TV clips', 'winget install Gyan.FFmpeg'), @('cloudflared', 'for players on 4G / 5G', 'winget install Cloudflare.cloudflared'))) {
    if (-not (Has $tool[0])) { Write-Host "    Optional, $($tool[1]): $($tool[2])" -ForegroundColor DarkGray }
  }
  $where = ''
  if (-not $env:TUBES_KEEP_PATH) {
    $key = Get-Item 'HKCU:\Environment'
    $path = $key.GetValue('Path', '', 'DoNotExpandEnvironmentNames')
    if (($path -split ';') -notcontains $bin) {
      Set-ItemProperty 'HKCU:\Environment' Path "$($path.TrimEnd(';'));$bin".TrimStart(';') -Type ExpandString
      [Environment]::SetEnvironmentVariable('TUBES_REFRESH', $null, 'User') # tells the other programs that the Path has changed
      $where = ', in a new terminal window'
    }
  }
  Write-Host "`n  To play: " -NoNewline; Write-Host 'tubes' -ForegroundColor Red -NoNewline; Write-Host "$where`n"
  if ($interactive -and (Read-Host '  Start the game now? [Y/n]') -notmatch '^n') { & (Join-Path $bin 'tubes.cmd') }
}
