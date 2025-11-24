// Scene Labeling Test
// This demonstrates the new scene labeling system

console.log("=== Scene Labeling System Test ===\n");

function toLetters(num) {
  let s = '';
  while (num > 0) {
    num--;
    s = String.fromCharCode(65 + (num % 26)) + s;
    num = Math.floor(num / 26);
  }
  return s;
}

// Simulated scene nodes
const testCases = [
  {
    name: "Initial scenes (no labels)",
    scenes: [
      { id: '1', sceneLabel: null },
      { id: '2', sceneLabel: null },
      { id: '3', sceneLabel: null }
    ],
    expected: ['1', '2', '3']
  },
  {
    name: "Insert between scene 1 and 2",
    scenes: [
      { id: '1', sceneLabel: '1' },
      { id: 'new1', sceneLabel: null },  // inserted
      { id: '2', sceneLabel: '2' }
    ],
    expected: ['1', '1A', '2']
  },
  {
    name: "Insert another between 1 and 1A",
    scenes: [
      { id: '1', sceneLabel: '1' },
      { id: 'new1', sceneLabel: '1A' },
      { id: 'new2', sceneLabel: null },  // inserted
      { id: '2', sceneLabel: '2' }
    ],
    expected: ['1', '1A', '1B', '2']
  },
  {
    name: "Append at end",
    scenes: [
      { id: '1', sceneLabel: '1' },
      { id: '2', sceneLabel: '2' },
      { id: 'new', sceneLabel: null }  // appended
    ],
    expected: ['1', '2', '3']
  },
  {
    name: "Complex: multiple inserts",
    scenes: [
      { id: '1', sceneLabel: '1' },
      { id: 'a', sceneLabel: null },
      { id: 'b', sceneLabel: null },
      { id: '2', sceneLabel: '2' },
      { id: 'c', sceneLabel: null },
      { id: '3', sceneLabel: '3' }
    ],
    expected: ['1', '1A', '1B', '2', '2A', '3']
  }
];

function assignLabels(scenes) {
  const result = [...scenes];
  
  for (let idx = 0; idx < result.length; idx++) {
    const scene = result[idx];
    
    if (!scene.sceneLabel) {
      // Find previous and next labeled scenes
      let prevLabel = null;
      let nextLabel = null;
      
      for (let j = idx - 1; j >= 0; j--) {
        if (result[j].sceneLabel) {
          prevLabel = result[j].sceneLabel;
          break;
        }
      }
      
      for (let j = idx + 1; j < result.length; j++) {
        if (result[j].sceneLabel) {
          nextLabel = result[j].sceneLabel;
          break;
        }
      }
      
      let newLabel;
      
      if (prevLabel && nextLabel) {
        // Between two labeled scenes - assign letter suffix
        const baseNum = parseInt(prevLabel.match(/^\d+/)?.[0] || '0');
        let letterCount = 0;
        for (let j = 0; j < idx; j++) {
          const label = result[j].sceneLabel || '';
          if (label.startsWith(`${baseNum}`) && label.length > baseNum.toString().length) {
            letterCount++;
          }
        }
        newLabel = `${baseNum}${toLetters(letterCount + 1)}`;
      } else {
        // Not between two scenes - assign next integer
        const maxInteger = result.reduce((max, sn) => {
          const label = sn.sceneLabel || '';
          const num = parseInt(label.match(/^\d+/)?.[0] || '0');
          return Math.max(max, num);
        }, 0);
        newLabel = `${maxInteger + 1}`;
      }
      
      result[idx].sceneLabel = newLabel;
    }
  }
  
  return result;
}

// Run tests
let passed = 0;
let failed = 0;

testCases.forEach(test => {
  const result = assignLabels(test.scenes);
  const labels = result.map(s => s.sceneLabel);
  const success = JSON.stringify(labels) === JSON.stringify(test.expected);
  
  if (success) {
    console.log(`✓ ${test.name}`);
    console.log(`  Result: ${labels.join(', ')}\n`);
    passed++;
  } else {
    console.log(`✗ ${test.name}`);
    console.log(`  Expected: ${test.expected.join(', ')}`);
    console.log(`  Got:      ${labels.join(', ')}\n`);
    failed++;
  }
});

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
