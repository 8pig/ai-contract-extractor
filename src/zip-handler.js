const fs = require('fs');
const JSZip = require('jszip');

async function extractZip(zipPath) {
  const data = fs.readFileSync(zipPath);
  const zip = await JSZip.loadAsync(data);
  const pdfFiles = [];

  for (const [name, file] of Object.entries(zip.files)) {
    if (name.endsWith('.pdf') && !file.dir) {
      const buffer = await file.async('nodebuffer');
      pdfFiles.push({ name, buffer });
    }
  }

  return pdfFiles;
}

module.exports = { extractZip };
