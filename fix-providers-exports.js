const fs = require('fs');
const path = require('path');

// 1. Add stubs to printMaster.ts
const printMasterPath = 'd:/cine/screenplay-assistant/src/lib/api/printMaster.ts';
if (fs.existsSync(printMasterPath)) {
  let content = fs.readFileSync(printMasterPath, 'utf8');
  if (!content.includes('export async function getPosterList')) {
    content += `
// ============================================
// STUBS FOR MISSING FUNCTIONS
// ============================================
export async function getPosterList(type: string): Promise<any[]> { return []; }
export async function deletePosterDetails(id: string): Promise<void> {}
export function buildPosterFlexPayload(data: any): any { return data; }
export async function updatePosterDetails(id: string, data: any): Promise<any> { return {}; }
export async function createAdFormat(id: string, data: any): Promise<any> { return {}; }
export async function updateAdFormat(id: string, formatId: string, data: any): Promise<any> { return {}; }
export async function deleteAdFormat(id: string, formatId: string): Promise<void> {}
export async function createPriceRule(id: string, data: any): Promise<any> { return {}; }
export async function deletePriceRule(id: string, ruleId: string): Promise<void> {}
export async function createDiscount(id: string, data: any): Promise<any> { return {}; }
export async function deleteDiscount(id: string, discId: string): Promise<void> {}
export function buildMerchClothingPayload(data: any): any { return data; }
export async function createGarmentColor(id: string, data: any): Promise<any> { return {}; }
export function buildStandeePayload(data: any): any { return data; }
`;
    fs.writeFileSync(printMasterPath, content);
    console.log('Appended stubs to printMaster.ts');
  }
}

// 2. Remove LayoutProvider wrapper from Mag and News providers
const pagesToRemoveLayoutProvider = [
  'd:/cine/screenplay-assistant/src/app/script/[id]/print-media/magazines/MagazinePageClient.tsx',
  'd:/cine/screenplay-assistant/src/app/script/[id]/print-media/newspaper/NewspaperPageClient.tsx'
];

pagesToRemoveLayoutProvider.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    content = content.replace(/import\s+\{\s*LayoutProvider\s*\}\s*from\s*['"]@\/store\/useLayoutStore['"];?\n?/g, '');
    content = content.replace(/<LayoutProvider>/g, '<>');
    content = content.replace(/<\/LayoutProvider>/g, '</>');
    fs.writeFileSync(filePath, content);
    console.log('Removed LayoutProvider from ' + filePath);
  }
});

// 3. Remove RadioCompareProvider wrapper from RadioPageClient
const radioPagePath = 'd:/cine/screenplay-assistant/src/app/script/[id]/broadcast-media/radio-ad/RadioPageClient.tsx';
if (fs.existsSync(radioPagePath)) {
  let content = fs.readFileSync(radioPagePath, 'utf8');
  content = content.replace(/import\s+\{\s*RadioCompareProvider\s*\}\s*from\s*['"]@\/store\/useRadioStore['"];?\n?/g, '');
  content = content.replace(/<RadioCompareProvider>/g, '<>');
  content = content.replace(/<\/RadioCompareProvider>/g, '</>');
  fs.writeFileSync(radioPagePath, content);
  console.log('Removed RadioCompareProvider from ' + radioPagePath);
}
