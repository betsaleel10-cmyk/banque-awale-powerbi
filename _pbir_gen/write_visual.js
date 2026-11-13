const fs = require('fs');
const path = require('path');
const REPORT_DIR = path.resolve(__dirname, '..', 'Projet Banque Base Donnees.Report');

function writeVisual(pageId, visual) {
  const dir = path.join(REPORT_DIR, 'definition', 'pages', pageId, 'visuals', visual.name);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'visual.json'), JSON.stringify(visual, null, 2));
}

function clearPageVisuals(pageId) {
  const dir = path.join(REPORT_DIR, 'definition', 'pages', pageId, 'visuals');
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      fs.rmSync(path.join(dir, f), { recursive: true, force: true });
    }
  } else {
    fs.mkdirSync(dir, { recursive: true });
  }
}

module.exports = { writeVisual, clearPageVisuals, REPORT_DIR };
