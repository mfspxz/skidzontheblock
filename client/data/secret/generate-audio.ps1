$ErrorActionPreference = 'Stop'
$sampleRate = 22050
$seconds = 12
$frames = $sampleRate * $seconds
$path = Join-Path $PSScriptRoot 'secret_ending.wav'
$stream = [System.IO.File]::Create($path)
$writer = [System.IO.BinaryWriter]::new($stream)
try {
  $writer.Write([System.Text.Encoding]::ASCII.GetBytes('RIFF'))
  $writer.Write([int](36 + $frames * 2))
  $writer.Write([System.Text.Encoding]::ASCII.GetBytes('WAVEfmt '))
  $writer.Write([int]16)
  $writer.Write([int16]1)
  $writer.Write([int16]1)
  $writer.Write([int]$sampleRate)
  $writer.Write([int]($sampleRate * 2))
  $writer.Write([int16]2)
  $writer.Write([int16]16)
  $writer.Write([System.Text.Encoding]::ASCII.GetBytes('data'))
  $writer.Write([int]($frames * 2))
  $melody = @(220.0, 261.625565, 329.627557, 293.664768, 261.625565, 196.0, 220.0, 261.625565, 329.627557, 392.0, 329.627557, 261.625565, 220.0, 196.0, 164.813778, 196.0)
  $chords = @(@(110.0, 164.813778, 220.0), @(98.0, 146.832384, 196.0), @(87.307058, 130.812783, 174.614116), @(98.0, 146.832384, 196.0))
  for ($i = 0; $i -lt $frames; $i++) {
    $t = $i / $sampleRate
    $noteIndex = [Math]::Floor($t / 0.75) % $melody.Length
    $noteTime = $t % 0.75
    $frequency = $melody[$noteIndex]
    $envelope = [Math]::Min(1.0, $noteTime / 0.035) * [Math]::Min(1.0, (0.75 - $noteTime) / 0.16)
    $sample = 0.19 * $envelope * [Math]::Sin(2 * [Math]::PI * $frequency * $t)
    $sample += 0.055 * $envelope * [Math]::Sin(2 * [Math]::PI * $frequency * 2 * $t)
    $chord = $chords[[Math]::Floor($t / 3) % $chords.Length]
    foreach ($chordFrequency in $chord) {
      $sample += 0.038 * [Math]::Sin(2 * [Math]::PI * $chordFrequency * $t)
    }
    $sample += 0.055 * [Math]::Sin(2 * [Math]::PI * 55.0 * $t)
    $fade = [Math]::Min(1.0, $t / 0.08) * [Math]::Min(1.0, ($seconds - $t) / 0.12)
    $writer.Write([int16][Math]::Round($sample * $fade * 32767))
  }
}
finally {
  $writer.Dispose()
  $stream.Dispose()
}
