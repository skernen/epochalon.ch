$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root=Split-Path $PSScriptRoot -Parent
$source=[System.Drawing.Bitmap]::new((Join-Path $root 'spiel/assets/atlas-source.png'))
$keys=@('forest','mountain','village','mine','settler','worker','warrior','boat')
$manifest=@()
for($i=0;$i -lt 8;$i++) {
 $size=256
 if($keys[$i] -eq 'village'){$size=512}
 $b=[System.Drawing.Bitmap]::new($size,$size,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
 $g=[System.Drawing.Graphics]::FromImage($b)
 $g.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
 $cell=[int]($source.Width/4)
 $rect=[System.Drawing.Rectangle]::new(($i%4)*$cell+5,[math]::Floor($i/4)*$cell+5,$cell-10,$cell-10)
 $g.DrawImage($source,[System.Drawing.Rectangle]::new(4,4,$size-8,$size-8),$rect,[System.Drawing.GraphicsUnit]::Pixel)
 $g.Dispose()
 # Remove only near-white edge-connected background; retain interior white clothing and sails.
 $queue=[System.Collections.Generic.Queue[int]]::new()
 $seen=[bool[]]::new($size*$size)
 for($a=0;$a -lt $size;$a++) { $queue.Enqueue($a);$queue.Enqueue(($size-1)*$size+$a);$queue.Enqueue($a*$size);$queue.Enqueue($a*$size+$size-1) }
 while($queue.Count -gt 0) { $k=$queue.Dequeue();if($seen[$k]){continue};$seen[$k]=$true;$x=$k%$size;$y=[int][math]::Floor($k/$size);$c=$b.GetPixel($x,$y)
 if($c.A -eq 0 -or ($c.R -gt 235 -and $c.G -gt 235 -and $c.B -gt 235)) { $b.SetPixel($x,$y,[System.Drawing.Color]::Transparent);if($x -gt 0){$queue.Enqueue($k-1)};if($x -lt $size-1){$queue.Enqueue($k+1)};if($y -gt 0){$queue.Enqueue($k-$size)};if($y -lt $size-1){$queue.Enqueue($k+$size)} }
 }
 $b.Save((Join-Path $root ('spiel/assets/'+$keys[$i]+'.png')),[System.Drawing.Imaging.ImageFormat]::Png);$b.Dispose()
 $manifest+=@{key=$keys[$i];contentId=$keys[$i];source='atlas-source.png';file=$keys[$i]+'.png';atlas=$null;rect=@(0,0,$size,$size);width=$size;height=$size;anchor=@(.5,.85);layer=if($i -lt 4){'landscape'}else{'unit'};variant=1;license='KI-generierte eigene Projektgrafik';origin='OpenAI imagegen; 2026-12-14'}
}
$source.Dispose()
@{version=1;assets=$manifest} | ConvertTo-Json -Depth 6 | Set-Content -Encoding utf8 (Join-Path $root 'spiel/assets/manifest.json')
