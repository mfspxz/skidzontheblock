[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'

try {
    $root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
    $engine = [IO.Path]::GetFullPath((Join-Path $root '.tools\godot\Godot_v4.7.2-stable_win64_console.exe'))
    $projectDirectory = [IO.Path]::GetFullPath((Join-Path $root 'godot'))
    $project = [IO.Path]::GetFullPath((Join-Path $projectDirectory 'project.godot'))
    $launcher = [IO.Path]::GetFullPath((Join-Path $root 'PLAY_EAST_VAN.cmd'))

    $requiredFiles = @(
        @{ Name = 'Launcher'; Path = $launcher },
        @{ Name = 'Godot 4.7.2 console executable'; Path = $engine },
        @{ Name = 'Godot project'; Path = $project }
    )

    foreach ($item in $requiredFiles) {
        if (-not (Test-Path -LiteralPath $item.Path -PathType Leaf)) {
            throw "$($item.Name) not found: $($item.Path)"
        }
        Write-Host "PASS $($item.Name): $($item.Path)"
    }

    if (-not (Test-Path -LiteralPath $projectDirectory -PathType Container)) {
        throw "Godot project directory not found: $projectDirectory"
    }

    $mainScene = $null
    foreach ($line in Get-Content -LiteralPath $project) {
        if ($line -match '^\s*run/main_scene\s*=\s*"res://([^"]+)"\s*$') {
            $mainScene = [IO.Path]::GetFullPath((Join-Path $projectDirectory $Matches[1]))
            break
        }
    }
    if (-not $mainScene) {
        throw "project.godot does not declare a res:// run/main_scene."
    }
    if (-not (Test-Path -LiteralPath $mainScene -PathType Leaf)) {
        throw "Main scene not found: $mainScene"
    }
    Write-Host "PASS Main scene: $mainScene"

    $launcherText = Get-Content -LiteralPath $launcher -Raw
    foreach ($requiredReference in @('.tools\godot\Godot_v4.7.2-stable_win64_console.exe', 'godot', '--path')) {
        if (-not $launcherText.Contains($requiredReference)) {
            throw "Launcher does not reference required path or argument: $requiredReference"
        }
    }
    Write-Host 'PASS Launcher references and launch argument'
    Write-Host 'Launcher validation passed. No installation required.'
    exit 0
}
catch {
    Write-Error $_
    exit 1
}
