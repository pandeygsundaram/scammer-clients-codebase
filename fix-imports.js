const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(fullPath));
        } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
            results.push(fullPath);
        }
    });
    return results;
}

const dirs = [
    'd:/cine/screenplay-assistant/src/features/cast-crew/custom-ui',
    'd:/cine/screenplay-assistant/src/features/cast-crew/components'
];

let count = 0;

for (const dir of dirs) {
    const files = walk(dir);

    files.forEach(file => {
        let content = fs.readFileSync(file, 'utf8');
        let original = content;

        content = content.replace(/from\s+[\"'](\.\.\/)+ui\/([^\"']+)[\"']/g, 'from \"@/components/ui/$2\"');
        content = content.replace(/from\s+[\"'](\.\.\/)+components\/ui\/([^\"']+)[\"']/g, 'from \"@/components/ui/$2\"');
        
        content = content.replace(/from\s+[\"'](\.\.\/)+lib\/custom-ui\/([^\"']+)[\"']/g, 'from \"@/features/cast-crew/custom-ui/$2\"');
        content = content.replace(/from\s+[\"'](\.\.\/)+custom-ui\/([^\"']+)[\"']/g, 'from \"@/features/cast-crew/custom-ui/$2\"');

        content = content.replace(/from\s+[\"'](\.\.\/)+lib\/types\/([^\"']+)[\"']/g, 'from \"@/features/cast-crew/types/$2\"');
        content = content.replace(/from\s+[\"'](\.\.\/)+types\/([^\"']+)[\"']/g, 'from \"@/features/cast-crew/types/$2\"');

        content = content.replace(/from\s+[\"'](\.\.\/)+lib\/(formDataTransform[^\"']*)[\"']/g, 'from \"@/features/cast-crew/utils/$2\"');
        content = content.replace(/from\s+[\"'](\.\.\/)+utils\/(formDataTransform[^\"']*)[\"']/g, 'from \"@/features/cast-crew/utils/$2\"');

        content = content.replace(/from\s+[\"'](\.\.\/)+lib\/utils[\"']/g, 'from \"@/lib/utils\"');

        content = content.replace(/from\s+[\"'](\.\.\/)+lib\/store\/useCastCrewStore[\"']/g, 'from \"@/store/useCastCrewStore\"');
        content = content.replace(/from\s+[\"'](\.\.\/)+store\/useCastCrewStore[\"']/g, 'from \"@/store/useCastCrewStore\"');
        
        if (content !== original) {
            fs.writeFileSync(file, content, 'utf8');
            count++;
        }
    });
}
console.log('Updated imports in ' + count + ' files.');
