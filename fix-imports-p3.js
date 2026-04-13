const fs = require('fs');
const path = require('path');

const radioComponentsPath = 'd:/cine/screenplay-assistant/src/features/radio/components';

const radioFiles = ['CompareBar.tsx', 'CompareDrawer.tsx', 'DetailsDrawer.tsx', 'RadioCard.tsx'];

radioFiles.forEach(file => {
  const fullPath = path.join(radioComponentsPath, file);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    content = content.replace(/from\s+['"]\.\.\/store\/useRadioStore['"]/g, 'from "@/store/useRadioStore"');
    fs.writeFileSync(fullPath, content);
    console.log(`Updated ${file}`);
  }
});

const seoProfilePath = 'd:/cine/screenplay-assistant/src/lib/api/SEOProfiles/seoAgencyProfile.ts';
if (fs.existsSync(seoProfilePath)) {
  let content = fs.readFileSync(seoProfilePath, 'utf8');
  content = content.replace(/from\s+['"]\.\.\/api-client['"]/g, 'from "@/lib/api-client"');
  fs.writeFileSync(seoProfilePath, content);
  console.log('Updated seoAgencyProfile.ts');
}
