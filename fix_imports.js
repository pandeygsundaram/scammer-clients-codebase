const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      processDir(fullPath);
    } else if (entry.isFile() && (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts'))) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let newContent = content
        .replace(/from\s+["'](?:\.\.\/)+ui\/([^"']+)["']/g, 'from "@/components/ui/$1"')
        .replace(/from\s+["'](?:\.\.\/)+lib\/([^"']+)["']/g, 'from "@/lib/$1"');
      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}
processDir('d:/cine/screenplay-assistant/src/features/audition');
