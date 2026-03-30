import * as fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(/leading-\[0\.85\]/g, 'leading-tight');
content = content.replace(/leading-\[1\.1\]/g, 'leading-tight');

fs.writeFileSync('src/App.tsx', content);
console.log('Replacements done.');
