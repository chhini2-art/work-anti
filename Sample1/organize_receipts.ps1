$targetFolder = "c:\work anti\sample1\샘플_사진들_영수증_엑셀파일\DemoReceipt"
$files = Get-ChildItem -Path $targetFolder -Filter "*.jpg"

if ($files.Count -eq 0) {
    Write-Host "No JPG files found in $targetFolder to organize."
    exit
}

$movedCount = 0

foreach ($file in $files) {
    # Extract date (YYYY-MM-DD) from LastWriteTime (modified date)
    $dateString = $file.LastWriteTime.ToString("yyyy-MM-dd")
    $destFolder = Join-Path -Path $targetFolder -ChildPath $dateString
    
    # Create folder natively if it doesn't exist
    if (-not (Test-Path -Path $destFolder)) {
        New-Item -ItemType Directory -Path $destFolder -Force | Out-Null
    }
    
    # Move the file into the respective date folder
    $destFile = Join-Path -Path $destFolder -ChildPath $file.Name
    Move-Item -Path $file.FullName -Destination $destFile -Force
    Write-Host "Moved $($file.Name) -> $dateString\"
    $movedCount++
}

Write-Host "`nSuccessfully categorized and moved $movedCount receipts into date folders!"
