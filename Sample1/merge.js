const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const dirPath = path.join(__dirname, '샘플_사진들_영수증_엑셀파일', 'DemoExcel');

try {
    const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.xlsx') && !f.startsWith('~'));
    
    if (files.length === 0) {
        console.log('No Excel files found.');
        process.exit(0);
    }
    
    let combinedData = [];
    
    files.forEach(file => {
        const filePath = path.join(dirPath, file);
        console.log(`Reading: ${file}`);
        const workbook = XLSX.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Convert to json (array of objects)
        const json = XLSX.utils.sheet_to_json(sheet);
        
        // Add source file info for reference
        const jsonWithSource = json.map(row => {
            row['Source File'] = file;
            return row;
        });
        
        combinedData = combinedData.concat(jsonWithSource);
    });
    
    // Create new workbook
    const newWorkbook = XLSX.utils.book_new();
    const newSheet = XLSX.utils.json_to_sheet(combinedData);
    XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Combined Expenses");
    
    const outputPath = path.join(__dirname, '취합본_비용처리.xlsx');
    XLSX.writeFile(newWorkbook, outputPath);
    
    console.log(`\nSuccessfully merged ${files.length} files into 취합본_비용처리.xlsx`);
} catch (err) {
    console.error('Error merging files:', err);
}
