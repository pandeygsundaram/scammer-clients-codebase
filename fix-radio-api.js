const fs = require('fs');
const path = require('path');

const files = [
  'radioAdFormat.ts',
  'radioDayWiseRates.ts',
  'radioLivePreview.ts',
  'radioTimeSlots.ts'
];

const basePath = 'd:/cine/screenplay-assistant/src/features/radio/api';

files.forEach(file => {
  const fullPath = path.join(basePath, file);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    content = content.replace(/from\s+['"](?:\.\.\/|\.\/)+api-client['"]/g, 'from "@/lib/api-client"');
    fs.writeFileSync(fullPath, content);
    console.log(`Updated ${file}`);
  }
});
