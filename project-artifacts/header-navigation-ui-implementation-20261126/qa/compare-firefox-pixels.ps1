param(
    [Parameter(Mandatory)]
    [ValidatePattern('^[a-z0-9-]+$')]
    [string] $Run
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
if ($PSVersionTable.PSEdition -eq 'Core') {
    $references = @(
        [System.Drawing.Bitmap].Assembly.Location,
        [System.Drawing.Color].Assembly.Location,
        [System.ComponentModel.Component].Assembly.Location,
        (Join-Path $PSHOME 'System.Runtime.dll')
    )
} else {
    $references = @('System.Drawing')
}
Add-Type -ReferencedAssemblies $references -TypeDefinition @'
using System;
using System.Drawing;

public static class HeaderEditorPixels
{
    public static int[] Compare(Bitmap reference, Bitmap live, int x, int y, int width, int height)
    {
        int changed = 0;
        int maxDelta = 0;
        int minX = x + width, minY = y + height, maxX = -1, maxY = -1;
        for (int row = y; row < y + height; row++)
        {
            for (int column = x; column < x + width; column++)
            {
                Color before = reference.GetPixel(column, row);
                Color after = live.GetPixel(column, row);
                if (before == after) continue;
                changed++;
                maxDelta = Math.Max(maxDelta, Math.Max(Math.Abs(before.R - after.R),
                    Math.Max(Math.Abs(before.G - after.G), Math.Abs(before.B - after.B))));
                minX = Math.Min(minX, column);
                minY = Math.Min(minY, row);
                maxX = Math.Max(maxX, column);
                maxY = Math.Max(maxY, row);
            }
        }
        return new[] { changed, maxDelta, minX, minY, maxX, maxY };
    }
}
'@

$runFolder = Join-Path $PSScriptRoot $Run
$parity = Get-Content -LiteralPath (Join-Path $runFolder 'firefox-parity.json') -Raw | ConvertFrom-Json
$report = foreach ($state in @('desktop', 'options', 'layout', 'behavior', 'narrow')) {
    $reference = [System.Drawing.Bitmap]::new((Join-Path $runFolder "approved-$state.png"))
    $live = [System.Drawing.Bitmap]::new((Join-Path $runFolder "live-$state.png"))
    try {
        if ($reference.Size -ne $live.Size) { throw "Different viewport screenshot sizes for $state" }
        $dimensions = $parity.pages.approved.$state.elements
        $frameY = [int][Math]::Floor($dimensions.frame.box[1])
        $inspectorX = [int][Math]::Round($dimensions.inspector.box[0])
        $inspectorY = [int][Math]::Ceiling($dimensions.inspector.box[1])
        $inspectorWidth = [int][Math]::Round($dimensions.inspector.box[2])
        $regions = @(
            @{ name = 'topbar-and-toolbar'; area = @(0, 0, $reference.Width, $frameY) },
            @{ name = 'inspector'; area = @($inspectorX, $inspectorY, $inspectorWidth, ($reference.Height - $inspectorY)) },
            @{ name = 'full-viewport'; area = @(0, 0, $reference.Width, $reference.Height) }
        )
        if ($state -eq 'options') {
            $panel = $dimensions.optionsPanel.box
            $regions += @{ name = 'preview-options'; area = @(
                ([int][Math]::Ceiling($panel[0]) + 4), ([int][Math]::Ceiling($panel[1]) + 4),
                ([int][Math]::Floor($panel[2]) - 8), ([int][Math]::Floor($panel[3]) - 8)
            ) }
        }
        foreach ($region in $regions) {
            $area = $region.area
            $metrics = [HeaderEditorPixels]::Compare($reference, $live, $area[0], $area[1], $area[2], $area[3])
            [PSCustomObject]@{
                state = $state
                region = $region.name
                pixels = $area[2] * $area[3]
                differentPixels = $metrics[0]
                maxChannelDelta = $metrics[1]
                differenceBounds = if ($metrics[0] -gt 0) { @($metrics[2], $metrics[3], $metrics[4], $metrics[5]) } else { $null }
            }
        }
    } finally {
        $reference.Dispose()
        $live.Dispose()
    }
}
$report | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $runFolder 'pixel-comparison.json') -Encoding utf8
$report | Format-Table state, region, pixels, differentPixels, maxChannelDelta, differenceBounds
