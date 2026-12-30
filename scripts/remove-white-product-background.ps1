param(
    [string]$SiteRoot = (Split-Path -Parent $PSScriptRoot),
    [int]$Limit = 0,
    [string[]]$OnlyFiles = @()
)

$ErrorActionPreference = 'Stop'
$SiteRoot = (Resolve-Path -LiteralPath $SiteRoot).Path
$utf8 = New-Object System.Text.UTF8Encoding($false)

Add-Type -AssemblyName System.Drawing

$source = @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class WhiteBackgroundProductImage
{
    public static bool HasWhiteBackground(string path)
    {
        using (var bitmap = new Bitmap(path))
        {
            int hits = 0;
            int samples = 100;
            for (int i = 0; i < samples; i++)
            {
                int x, y;
                if (i < 25) { x = i * (bitmap.Width - 1) / 24; y = 0; }
                else if (i < 50) { x = bitmap.Width - 1; y = (i - 25) * (bitmap.Height - 1) / 24; }
                else if (i < 75) { x = (i - 50) * (bitmap.Width - 1) / 24; y = bitmap.Height - 1; }
                else { x = 0; y = (i - 75) * (bitmap.Height - 1) / 24; }
                Color c = bitmap.GetPixel(x, y);
                int min = Math.Min(c.R, Math.Min(c.G, c.B));
                int max = Math.Max(c.R, Math.Max(c.G, c.B));
                if (c.A > 245 && min >= 238 && max - min <= 20) hits++;
            }
            return hits >= 50;
        }
    }

    private static bool IsBackground(Color c)
    {
        int min = Math.Min(c.R, Math.Min(c.G, c.B));
        int max = Math.Max(c.R, Math.Max(c.G, c.B));
        return c.A > 0 && min >= 224 && max - min <= 20;
    }

    public static void MakeTransparent(string input, string output)
    {
        using (var bitmap = new Bitmap(input))
        {
            int width = bitmap.Width, height = bitmap.Height, count = width * height;
            var pixels = new Color[count];
            var seen = new bool[count];
            var queue = new int[count];
            for (int y = 0; y < height; y++)
                for (int x = 0; x < width; x++)
                    pixels[y * width + x] = bitmap.GetPixel(x, y);

            int head = 0, tail = 0;
            Action<int> add = (index) => {
                if (!seen[index] && IsBackground(pixels[index])) { seen[index] = true; queue[tail++] = index; }
            };
            for (int x = 0; x < width; x++) { add(x); add((height - 1) * width + x); }
            for (int y = 0; y < height; y++) { add(y * width); add(y * width + width - 1); }

            while (head < tail)
            {
                int index = queue[head++], x = index % width, y = index / width;
                if (x > 0) add(index - 1);
                if (x + 1 < width) add(index + 1);
                if (y > 0) add(index - width);
                if (y + 1 < height) add(index + width);
            }

            using (var result = new Bitmap(width, height, PixelFormat.Format32bppArgb))
            {
                for (int y = 0; y < height; y++)
                    for (int x = 0; x < width; x++)
                    {
                        int index = y * width + x;
                        Color c = pixels[index];
                        if (seen[index])
                        {
                            int min = Math.Min(c.R, Math.Min(c.G, c.B));
                            int alpha = Math.Max(0, Math.Min(255, (250 - min) * 255 / 26));
                            c = Color.FromArgb(alpha, c.R, c.G, c.B);
                        }
                        result.SetPixel(x, y, c);
                    }
                result.Save(output, ImageFormat.Png);
            }
        }
    }
}
'@
Add-Type -TypeDefinition $source -ReferencedAssemblies System.Drawing

$htmlFiles = Get-ChildItem -LiteralPath $SiteRoot -Filter '*.html' -File -Recurse
$images = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
foreach ($html in $htmlFiles) {
    $content = [IO.File]::ReadAllText($html.FullName, [System.Text.Encoding]::UTF8)
    foreach ($match in [regex]::Matches($content, '<div class="producto-card__img"><img[^>]+src=["'']([^"'']+)', 'IgnoreCase')) {
        $src = $match.Groups[1].Value
        if ($src -match '^(https?:|data:)' -or $src -match '(?i)-sin-fondo\.png$') { continue }
        $local = [Uri]::UnescapeDataString(($src -split '[?#]')[0]).Replace('/', [IO.Path]::DirectorySeparatorChar)
        $path = [IO.Path]::GetFullPath((Join-Path $html.DirectoryName $local))
        if ($path.StartsWith($SiteRoot, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $path)) {
            [void]$images.Add($path)
        }
    }
}

if ($OnlyFiles.Count -gt 0) {
    $selected = [System.Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    $selectedFiles = if ($OnlyFiles.Count -eq 1) { $OnlyFiles[0] -split '\|' } else { $OnlyFiles }
    foreach ($file in $selectedFiles) { [void]$selected.Add([IO.Path]::GetFullPath($file)) }
    $images = [System.Collections.Generic.HashSet[string]]::new(
        [string[]]@($images | Where-Object { $selected.Contains($_) }),
        [StringComparer]::OrdinalIgnoreCase
    )
}

$processed = 0
foreach ($path in $images) {
    if (-not [WhiteBackgroundProductImage]::HasWhiteBackground($path)) { continue }
    if ($Limit -gt 0 -and $processed -ge $Limit) { break }
    $directory = Split-Path -Parent $path
    $base = [IO.Path]::GetFileNameWithoutExtension($path)
    $output = Join-Path $directory ($base + '-sin-fondo.png')
    [WhiteBackgroundProductImage]::MakeTransparent($path, $output)
    $oldRelative = $path.Substring($SiteRoot.Length).TrimStart('\').Replace('\', '/')
    $newRelative = $output.Substring($SiteRoot.Length).TrimStart('\').Replace('\', '/')
    foreach ($html in $htmlFiles) {
        $content = [IO.File]::ReadAllText($html.FullName, [System.Text.Encoding]::UTF8)
        $updated = $content.Replace($oldRelative, $newRelative)
        if ($updated -ne $content) { [IO.File]::WriteAllText($html.FullName, $updated, $utf8) }
    }
    $processed++
}

Write-Output "Imágenes procesadas: $processed"
Write-Output 'Los originales se conservaron. Para procesar nuevas fotos, ejecute este script desde PowerShell.'
