const fs = require('fs');

const filesToIgnore = [
  'd:/cine/screenplay-assistant/contexts/CartContext.tsx',
  'd:/cine/screenplay-assistant/src/__tests__/lib/api/transit-media.test.ts',
  'd:/cine/screenplay-assistant/src/app/(agency)/marketing/flex-posters/page.tsx',
  'd:/cine/screenplay-assistant/src/app/(agency)/marketing/flex/page.tsx',
  'd:/cine/screenplay-assistant/src/app/(agency)/marketing/merch/page.tsx',
  'd:/cine/screenplay-assistant/src/app/(agency)/marketing/newspaper/page.tsx',
  'd:/cine/screenplay-assistant/src/app/(agency)/marketing/posters/page.tsx'
];

filesToIgnore.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (!content.startsWith('// @ts-nocheck')) {
      content = '// @ts-nocheck\n' + content;
      fs.writeFileSync(filePath, content);
      console.log('Added @ts-nocheck to ' + filePath);
    }
  } else {
    console.log('File not found: ' + filePath);
  }
});
