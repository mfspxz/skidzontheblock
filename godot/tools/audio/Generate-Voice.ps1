param([string]$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..")).Path)

Add-Type -AssemblyName System.Speech
$cast = Get-Content -Raw (Join-Path $ProjectRoot "godot/data/dialogue/voice_cast.json") | ConvertFrom-Json
$scenes = Get-Content -Raw (Join-Path $ProjectRoot "godot/data/dialogue/voice_scenes.json") | ConvertFrom-Json
$outputDirectory = Join-Path $ProjectRoot "godot/assets/audio/voice"
New-Item -ItemType Directory -Force $outputDirectory | Out-Null
$voices = @("Microsoft David Desktop", "Microsoft Zira Desktop")
$rates = @(-1, -3, 4, -2, 3, 0, -1, -2, 1, 2, -3, 0, -1, -2, 1)
$pitches = @("-2st", "+2st", "-1st", "+1st", "-2st", "+1st", "+2st", "-1st", "+1st", "-2st", "+2st", "-1st", "+1st", "-2st", "+2st")
$pitchScales = @(0.92, 0.78, 1.18, 0.86, 1.22, 0.95, 1.08, 0.82, 0.88, 1.12, 0.84, 1.04, 0.96, 0.90, 1.00)
$settings = @{}
$clips = New-Object System.Collections.Generic.List[object]
$generated = 0

function New-Clip {
    param([string]$Kind, [string]$SceneId, [int]$LineIndex, [int]$SpeakerIndex, [string]$Speaker, [string]$Text)
    $voice = $voices[$SpeakerIndex % 2]
    $rate = $rates[$SpeakerIndex]
    $pitch = $pitches[$SpeakerIndex]
    $filename = if ($Kind -eq "showcase") { "showcase_$Speaker.wav" } else { "${SceneId}_$($LineIndex.ToString('000')).wav" }
    $path = Join-Path $outputDirectory $filename
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
    try {
        $synth.SelectVoice($voice)
        $synth.Rate = $rate
        $synth.SetOutputToWaveFile($path)
        $escaped = [System.Security.SecurityElement]::Escape($Text)
        $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><voice name='$voice'><prosody pitch='$pitch'>$escaped</prosody></voice></speak>"
        try {
            $synth.SpeakSsml($ssml)
        } catch {
            $synth.SetOutputToWaveFile($path)
            $synth.Speak($Text)
        }
    } finally {
        $synth.Dispose()
    }
    if ((Test-Path $path) -and ((Get-Item $path).Length -gt 44)) {
        $script:generated++
        $script:clips.Add([ordered]@{
            kind = $Kind
            scene_id = $SceneId
            line_index = $LineIndex
            speaker = $Speaker
            text = $Text
            path = "res://assets/audio/voice/$filename"
            provider = "Windows SAPI local"
            voice_name = $voice
            rate = $rate
            ssml_pitch = $pitch
            runtime_pitch_scale = $pitchScales[$SpeakerIndex]
            source = "Original East Van script"
        }) | Out-Null
    }
}

for ($index = 0; $index -lt $cast.characters.Count; $index++) {
    $character = $cast.characters[$index]
    $settings[$character.id] = $index
    New-Clip -Kind "showcase" -SceneId "showcase" -LineIndex 0 -SpeakerIndex $index -Speaker $character.id -Text $character.showcase.text
}

foreach ($sceneProperty in @("shared_scene", "ensemble_finale")) {
    $scene = $scenes.$sceneProperty
    for ($lineIndex = 0; $lineIndex -lt $scene.lines.Count; $lineIndex++) {
        $line = $scene.lines[$lineIndex]
        $speakerIndex = $settings[$line.speaker]
        New-Clip -Kind "scene" -SceneId $scene.id -LineIndex $lineIndex -SpeakerIndex $speakerIndex -Speaker $line.speaker -Text $line.text
    }
}

$manifest = [ordered]@{
    schema_version = 1
    provider = "Windows SAPI local"
    source_policy = "Original scripts only; no game, film, television, or commercial voice samples"
    generated_clips = $generated
    clips = $clips
}
$manifestPath = Join-Path $ProjectRoot "godot/data/audio/voice_manifest.json"
New-Item -ItemType Directory -Force (Split-Path $manifestPath) | Out-Null
$manifest | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 $manifestPath
Write-Output "Generated $generated original voice clips in $outputDirectory"
