const fs = require('fs');
const path = require('path');

const dir = 'c:/Users/harsh_isu7tmt/OneDrive/Desktop/CardioSense AI/frontend/src/pages';
const layoutsDir = 'c:/Users/harsh_isu7tmt/OneDrive/Desktop/CardioSense AI/frontend/src/layouts.tsx'; // just in case it exists, user said "and frontend/src/layouts.tsx"

function walk(dir, callback) {
    if (!fs.existsSync(dir)) return;
    let stat = fs.statSync(dir);
    if (!stat.isDirectory()) {
         callback(dir);
         return;
    }
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walk(dirPath, callback) : callback(dirPath);
    });
}

const files = [];
walk(dir, f => files.push(f));
if (fs.existsSync(layoutsDir)) files.push(layoutsDir);

files.forEach(filePath => {
    if (filePath.endsWith('.tsx') || filePath.endsWith('.jsx')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let oldContent = content;

        // Replace literal tags
        // Handle normal className="..."
        content = content.replace(/<span\s+className=\"material-symbols-outlined[^\"]*\"(?:\s+style=\{[^\}]+\})?\s*>/g, 
            '<span className="material-icons" style={{fontSize:\'20px\', verticalAlign:\'middle\'}}>');
            
        // Handle template literal className={`...`}
        content = content.replace(/<span\s+className=\{`material-symbols-outlined[^`]*`\}(?:\s+style=\{[^\}]+\})?\s*>/g, 
            '<span className="material-icons" style={{fontSize:\'20px\', verticalAlign:\'middle\'}}>');
            
        // Handle user's specific case text replacements like "science Aspirin" if they don't have span wraps
        // The user says "find ALL instances where icon names appear as plain text in JSX like:" 
        // Wait, my grep proved they DO have span wraps (e.g. <span className="material-symbols-outlined">science</span>)
        // Except maybe "hub" watermark text: "hub" watermark text -> remove it entirely (it was a background icon).
        if (filePath.includes('Dataset.tsx')) {
            // Find "hub" watermark and remove it. It was:
            // <div className="absolute -right-4 -top-4 text-surface-container-highest opacity-50 group-hover:text-primary/10 transition-colors duration-500">
            //    <span className="material-symbols-outlined text-8xl" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
            // </div>
            content = content.replace(/<div className="absolute -right-4 -top-4 text-surface-container-highest opacity-50 [^>]+>\s*<span className="material-icons" style=\{\{fontSize:'20px', verticalAlign:'middle'\}\}>hub<\/span>\s*<\/div>/g, '');
        }

        if (content !== oldContent) {
            fs.writeFileSync(filePath, content);
            console.log('Updated icons in', filePath);
        }
    }
});
