const fs = require('fs');
const path = require('path');

const files = [
    { path: 'src/customer/DashBoard.jsx', prefix: 'cd-' },
    { path: 'src/pro/DashBoard.jsx', prefix: 'pd-' },
    { path: 'src/admin/Dashboard.jsx', prefix: 'ad-' }
];

files.forEach(({ path: filePath, prefix }) => {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace prefix with dash-
    const regex = new RegExp(`\\b${prefix}`, 'g');
    content = content.replace(regex, 'dash-');
    
    if (!content.includes('import "../pages/Dashboard.css"')) {
        const importRegex = /^import.*$/gm;
        let lastImport = '';
        let match;
        while ((match = importRegex.exec(content)) !== null) {
            lastImport = match[0];
        }
        
        if (lastImport) {
            content = content.replace(lastImport, lastImport + '\nimport "../pages/Dashboard.css";');
        }
    }
    
    fs.writeFileSync(filePath, content, 'utf8');
});

console.log("Replacement complete.");
