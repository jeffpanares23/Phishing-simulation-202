import * as fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(/font-black/g, 'font-bold');
content = content.replace(/tracking-tighter/g, 'tracking-normal');
content = content.replace(/tracking-tight/g, 'tracking-normal');
content = content.replace(/tracking-\[0\.4em\]/g, 'tracking-widest');
content = content.replace(/tracking-\[0\.3em\]/g, 'tracking-wider');
content = content.replace(/tracking-\[0\.2em\]/g, 'tracking-wider');

fs.writeFileSync('src/App.tsx', content);
console.log('Replacements done.');
