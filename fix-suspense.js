const fs = require('fs');
const path = require('path');

const files = [
  "src/app/cast-crew/settings/page.tsx",
  "src/app/cast-crew/audition-jobs/[jobid]/page.tsx",
  "src/app/(agency)/marketing/standee/page.tsx",
  "src/app/(agency)/marketing/flex/page.tsx",
  "src/app/(agency)/marketing/settings/page.tsx",
  "src/app/(agency)/marketing/merch/page.tsx",
  "src/app/(agency)/marketing/flex-posters/page.tsx",
  "src/app/(agency)/marketing/posters/page.tsx"
];

for (const filepath of files) {
  const fullPath = path.join(process.cwd(), filepath);
  if (!fs.existsSync(fullPath)) continue;

  let content = fs.readFileSync(fullPath, 'utf8');

  if (content.includes('function SuspenseWrapper')) continue;

  const exportMatch = content.match(/export default function\s+([A-Za-z0-9_]+)\s*\(/);
  if (exportMatch) {
    const fnName = exportMatch[1];
    content = content.replace(exportMatch[0], `function ${fnName}(`);
    
    if (!content.includes('Suspense')) {
        let replaced = false;
        content = content.replace(/import\s+{([^}]*)}\s+from\s+["']react["'];/, (match, p1) => {
            replaced = true;
            return `import { ${p1}, Suspense } from "react";`;
        });
        if (!replaced) {
            content = content.replace(/import\s+React\s+(?:,\s*{([^}]*)})?\s+from\s+["']react["'];/, (match, p1) => {
                replaced = true;
                return p1 ? `import React, { ${p1}, Suspense } from "react";` : `import React, { Suspense } from "react";`;
            });
        }
        if (!replaced) {
            content = `import { Suspense } from "react";\n` + content;
        }
    } else {
        // If Suspense is in the file but maybe not imported properly (e.g. comment), we ensure it's imported
        // Actually it's probably already imported if included. We'll trust it.
    }

    content += `\n\nexport default function SuspenseWrapper(props: any) {\n  return (\n    <Suspense fallback={null}>\n      <${fnName} {...props} />\n    </Suspense>\n  );\n}\n`;
    fs.writeFileSync(fullPath, content);
    console.log(`Updated ${filepath}`);
  }
}
