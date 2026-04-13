const fs = require('fs');

const pagesToRemoveLayoutProvider = [
  'd:/cine/screenplay-assistant/src/app/magazines/MagazinePageClient.tsx',
  'd:/cine/screenplay-assistant/src/app/newspaper/NewspaperPageClient.tsx'
];

pagesToRemoveLayoutProvider.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    content = content.replace(/import\s+\{\s*LayoutProvider\s*\}\s*from\s*['"]@\/store\/useLayoutStore['"];?\n?/g, '');
    content = content.replace(/<LayoutProvider>/g, '<>');
    content = content.replace(/<\/LayoutProvider>/g, '</>');
    fs.writeFileSync(filePath, content);
    console.log('Removed LayoutProvider from ' + filePath);
  } else {
    console.log('File not found: ' + filePath);
  }
});

const radioPagePath = 'd:/cine/screenplay-assistant/src/app/radio-ad/RadioPageClient.tsx';
if (fs.existsSync(radioPagePath)) {
  let content = fs.readFileSync(radioPagePath, 'utf8');
  content = content.replace(/import\s+\{\s*RadioCompareProvider\s*\}\s*from\s*['"]@\/store\/useRadioStore['"];?\n?/g, '');
  content = content.replace(/<RadioCompareProvider>/g, '<>');
  content = content.replace(/<\/RadioCompareProvider>/g, '</>');
  fs.writeFileSync(radioPagePath, content);
  console.log('Removed RadioCompareProvider from ' + radioPagePath);
} else {
  console.log('File not found: ' + radioPagePath);
}
