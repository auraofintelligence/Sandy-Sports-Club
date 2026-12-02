$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')).TrimEnd('\')
$expectedRoot = 'G:\GithubLocal-PC\Sandy-Sports-Club'
if ($projectRoot -ine $expectedRoot) { throw "Run this from $expectedRoot\tools." }
Set-Location -LiteralPath $projectRoot
$origin = & git remote get-url origin
if ($LASTEXITCODE -ne 0 -or $origin.Trim() -ne 'https://github.com/auraofintelligence/Sandy-Sports-Club.git') { throw 'Unexpected Git remote.' }
$branch = & git symbolic-ref --short HEAD
if ($LASTEXITCODE -ne 0 -or $branch.Trim() -ne 'main') { throw 'Expected the local main branch.' }
& git fetch origin main
if ($LASTEXITCODE -ne 0) { throw 'Could not fetch GitHub main.' }
$target = (& git rev-parse refs/remotes/origin/main).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Could not read GitHub main.' }
$entries = & git ls-tree -r --full-tree $target
if ($LASTEXITCODE -ne 0) { throw 'Could not read the remote file list.' }
foreach ($entry in $entries) {
    if ($entry -notmatch '^100(?:644|755) blob ([a-f0-9]{40})\t(.+)$') { throw "Unexpected Git entry: $entry" }
    $expectedHash = $Matches[1]
    $relative = $Matches[2]
    $file = [IO.Path]::GetFullPath((Join-Path $projectRoot $relative))
    if (-not $file.StartsWith($projectRoot+'\', [StringComparison]::OrdinalIgnoreCase)) { throw "Invalid file path: $relative" }
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing local file: $relative" }
    $actualHash = (& git hash-object --no-filters -- $relative).Trim()
    if ($LASTEXITCODE -ne 0 -or $actualHash -ne $expectedHash) { throw "Local file differs from main: $relative. No local history was changed." }
}
# Update local history and the index only after every remote file matches. Working files are preserved.
& git reset --mixed $target
if ($LASTEXITCODE -ne 0) { throw 'Could not update local Git history.' }
& git branch --set-upstream-to=origin/main main
if ($LASTEXITCODE -ne 0) { throw 'Could not set the main tracking branch.' }
& git status --short --branch
Write-Host "Verified files and local main at $target. No working files were replaced or deleted."
