import fs from 'fs';
import path from 'path';

function findFiles(dir, ext, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      findFiles(filePath, ext, fileList);
    } else if (filePath.endsWith(ext)) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

const srcDir = path.join(process.cwd(), 'src');
const allTsxFiles = findFiles(srcDir, '.tsx');
const allTsFiles = findFiles(srcDir, '.ts');
const allFiles = [...allTsxFiles, ...allTsFiles];

const components = allTsxFiles.filter(f => !f.includes('main.tsx') && !f.includes('App.tsx'));

const deadComponents = [];

for (const comp of components) {
  const compName = path.basename(comp, '.tsx');
  let isImported = false;

  for (const file of allFiles) {
    if (file === comp) continue;
    const content = fs.readFileSync(file, 'utf-8');
    // Check if compName is used in the file, or if the file imports this component.
    // We check for `import.*${compName}` or `lazy(.*${compName}`
    if (content.includes(compName)) {
      isImported = true;
      break;
    }
  }

  if (!isImported) {
    deadComponents.push(comp);
  }
}

console.log('Dead Components found:');
deadComponents.forEach(c => console.log(c.replace(process.cwd(), '')));
