const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.next') {
        processDir(fullPath);
      }
    } else if (entry.isFile() && (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts'))) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let newContent = content
        .replace(/from\s+["']@\/lib\/utils\/audition["']/g, 'from "@/features/audition/lib/utils/audition"')
        .replace(/from\s+["']@\/lib\/hooks["']/g, 'from "@/hooks/audition"')
        .replace(/from\s+["']@\/lib\/api\/queries["']/g, 'from "@/features/audition/lib/api/queries"')
        .replace(/from\s+["']@\/components\/radio\/([^"']+)["']/g, 'from "@/features/radio/components/$1"')
        .replace(/from\s+["']@\/components\/newspaper\/([^"']+)["']/g, 'from "@/features/newspaper/components/$1"')
        .replace(/from\s+["']@\/components\/hoarding\/([^"']+)["']/g, 'from "@/features/hoarding/components/$1"')
        .replace(/from\s+["']@\/components\/tv\/([^"']+)["']/g, 'from "@/features/tv/components/$1"')
        .replace(/from\s+["']@\/lib\/api\/hoardingProducer["']/g, 'from "@/features/hoarding/api/hoardingProducer"')
        .replace(/from\s+["']@\/lib\/api\/newsAgency["']/g, 'from "@/features/newspaper/api/newsAgency"');

      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent);
        console.log(`Updated paths in ${fullPath}`);
      }
    }
  }
}
processDir('d:/cine/screenplay-assistant/src');
