$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false

$mergedWorkbook = $excel.Workbooks.Add()
$mergedSheet = $mergedWorkbook.Sheets.Item(1)
$mergedRow = 1

$folder = (Get-Item ".\샘플_사진들_영수증_엑셀파일\DemoExcel").FullName
$files = Get-ChildItem -Path $folder -Filter "*.xlsx"

foreach ($file in $files) {
    try {
        $workbook = $excel.Workbooks.Open($file.FullName)
        $sheet = $workbook.Sheets.Item(1)
        $usedRange = $sheet.UsedRange
        If ($mergedRow -eq 1) {
            $usedRange.Copy() | Out-Null
            $mergedSheet.Cells.Item($mergedRow, 1).PasteSpecial(-4104) | Out-Null
            $mergedRow += $usedRange.Rows.Count
        } Else {
            $rows = $usedRange.Rows.Count
            $cols = $usedRange.Columns.Count
            if ($rows -gt 1) {
                $rangeToCopy = $sheet.Range($sheet.Cells.Item(2, 1), $sheet.Cells.Item($rows, $cols))
                $rangeToCopy.Copy() | Out-Null
                $mergedSheet.Cells.Item($mergedRow, 1).PasteSpecial(-4104) | Out-Null
                $mergedRow += ($rows - 1)
            }
        }
        $workbook.Close($false)
    } catch {
        Write-Host "Error processing $($file.Name)"
    }
}

$outputFile = (Resolve-Path ".\").Path + "\최종_비용처리_취합.xlsx"
if (Test-Path $outputFile) { Remove-Item $outputFile -Force }
try {
    $mergedWorkbook.SaveAs($outputFile, 51)
    Write-Host "Success: $outputFile"
} catch {
    Write-Host "Save failed: $($_.Exception.Message)"
}
$mergedWorkbook.Close($false)
$excel.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
