const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

function execAsync(command) {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        reject(new Error((stderr && stderr.trim()) || error.message));
      } else {
        resolve(stdout);
      }
    });
  });
}

// winget-installed SumatraPDF often isn't added to PATH, so check common install
// locations (including the per-user WinGet packages folder) before giving up.
function findWingetSumatra() {
  const wingetDir = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Packages');
  if (!wingetDir || !fs.existsSync(wingetDir)) return null;

  const match = fs.readdirSync(wingetDir).find((name) => name.startsWith('SumatraPDF.SumatraPDF'));
  if (!match) return null;

  // The exe may sit directly in the package folder or one level deeper in a version subfolder.
  const found = fs.readdirSync(path.join(wingetDir, match), { withFileTypes: true, recursive: true })
    .find((entry) => entry.isFile() && entry.name === 'SumatraPDF.exe');
  return found ? path.join(found.parentPath || found.path, found.name) : null;
}

let cachedSumatraPath;

// SumatraPDF supports silent, headless CLI printing; the legacy Windows "print"
// command is unreliable for PDFs and breaks when run concurrently.
async function resolveSumatraPath() {
  if (cachedSumatraPath !== undefined) return cachedSumatraPath;

  const candidates = [
    process.env.SUMATRA_PATH,
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'SumatraPDF', 'SumatraPDF.exe'),
    process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'SumatraPDF', 'SumatraPDF.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'SumatraPDF', 'SumatraPDF.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links', 'SumatraPDF.exe'),
    findWingetSumatra(),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      cachedSumatraPath = candidate;
      return cachedSumatraPath;
    }
  }

  try {
    await execAsync('where SumatraPDF.exe');
    cachedSumatraPath = 'SumatraPDF.exe';
  } catch {
    cachedSumatraPath = null;
  }
  return cachedSumatraPath;
}

async function printWithSumatra(sumatraPath, pdfPath, printerName, copies) {
  const command = `"${sumatraPath}" -print-to "${printerName}" -print-settings "${copies}x,noscale" -silent "${pdfPath}"`;
  await execAsync(command);
}

async function printWithLegacyCommand(pdfPath, printerName) {
  const command = `print /d:"${printerName}" "${pdfPath}"`;
  await execAsync(command);
}

/**
 * Sends PDF to Windows printer
 * @param {string} pdfPath - Path to PDF file
 * @param {number} copies - Number of copies to print (default: 1)
 * @returns {Promise<void>}
 */
async function printPdf(pdfPath, copies = 1) {
  const printerName = process.env.PRINTER_NAME;

  if (!printerName) {
    throw new Error('PRINTER_NAME not configured in .env');
  }

  console.log(`  🖨️ Printer: ${printerName}`);
  console.log(`  📄 File: ${pdfPath}`);
  console.log(`  📋 Copies: ${copies}`);

  const sumatraPath = await resolveSumatraPath();

  if (sumatraPath) {
    console.log(`  🔄 Sending ${copies} ${copies === 1 ? 'copy' : 'copies'} via SumatraPDF (${sumatraPath})...`);
    await printWithSumatra(sumatraPath, pdfPath, printerName, copies);
    console.log(`  ✅ Print job sent (${copies} ${copies === 1 ? 'copy' : 'copies'})`);
    return;
  }

  console.warn('  ⚠️ SumatraPDF not found, falling back to legacy "print" command (less reliable).');
  console.warn('     Install SumatraPDF (winget install SumatraPDF.SumatraPDF) or set SUMATRA_PATH in .env for reliable printing.');

  let successful = 0;
  const errors = [];

  // Run sequentially - the legacy "print" command fails when invoked concurrently for the same printer.
  for (let copyNumber = 1; copyNumber <= copies; copyNumber++) {
    console.log(`  🔄 Printing copy ${copyNumber}/${copies}...`);
    try {
      await printWithLegacyCommand(pdfPath, printerName);
      successful++;
      console.log(`  ✅ Copy ${copyNumber} sent to printer`);
    } catch (error) {
      console.error(`  ⚠️ Error printing copy ${copyNumber}:`, error.message);
      errors.push({ copy: copyNumber, error: error.message });
    }
  }

  console.log(`\n  📊 Print Summary:`);
  console.log(`     ✅ Successful: ${successful}/${copies}`);
  if (errors.length > 0) {
    console.log(`     ❌ Failed: ${errors.length}/${copies}`);
    console.warn(`\n  ⚠️ Some copies failed to print. Check printer status.`);
  }

  if (successful === 0) {
    throw new Error('All print jobs failed');
  }
}

module.exports = { printPdf };
