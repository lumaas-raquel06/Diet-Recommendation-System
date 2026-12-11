# Resize newly generated originals for small mobile thumbnails; keep originals.
Add-Type -AssemblyName System.Drawing
$assetFolder = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../assets/meal-photos'))
$originalFolder = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../output/imagegen/meal-originals'))
New-Item -ItemType Directory -Path $originalFolder -Force | Out-Null
$encoder = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoderParams = New-Object Drawing.Imaging.EncoderParameters 1
$encoderParams.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), ([long]82)
foreach ($mealId in (@('b','l','d','s') | ForEach-Object { $category = $_; 16..22 | ForEach-Object { "$category$_" } }) + @('ds046','ds079','ds082','ds095','ds101','ds125','ds129','ds133','ds083','ds128','family-shrimp','family-beef','family-pork','family-pork_veg','family-mussels','family-fish','family-squid','family-chicken','family-egg_veg','family-tofu_veg','family-noodles','family-corned_beef')) {
        $inputPath = Join-Path $assetFolder "$mealId.png"
        $outputPath = Join-Path $assetFolder "$mealId.jpg"
        $archivePath = Join-Path $originalFolder "$mealId.png"
        if (!(Test-Path -LiteralPath $inputPath)) {
            if (Test-Path -LiteralPath $outputPath) { continue }
            throw "Missing generated image: $mealId"
        }
        $source = [Drawing.Image]::FromFile($inputPath)
        $thumbnail = New-Object Drawing.Bitmap 384,384
        $graphics = [Drawing.Graphics]::FromImage($thumbnail)
        try {
            $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.DrawImage($source, 0, 0, 384, 384)
            $thumbnail.Save($outputPath, $encoder, $encoderParams)
        } finally {
            $graphics.Dispose()
            $thumbnail.Dispose()
            $source.Dispose()
        }
        if (!(Test-Path -LiteralPath $archivePath)) {
            Move-Item -LiteralPath $inputPath -Destination $archivePath
        }
}
$encoderParams.Dispose()
