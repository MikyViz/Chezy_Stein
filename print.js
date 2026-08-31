const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

// Uses execFile (argv array) instead of exec (shell string) so cmd.exe never
// re-parses the quoting - a quoted exe path fed through exec() can get its
// arguments mangled by cmd.exe, which broke SumatraPDF's argument parsing.
function execFileAsync(file, args) {
  return new Promise((resolve, reject) => {
    execFile(file, args, (error, stdout, stderr) => {
      if (error) {
        const details = [`exit code ${error.code}`, stderr && stderr.trim(), stdout && stdout.trim()]
          .filter(Boolean)
          .join(' | ');
        reject(new Error(details || error.message));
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
    await execFileAsync('where', ['SumatraPDF.exe']);
    cachedSumatraPath = 'SumatraPDF.exe';
  } catch {
    cachedSumatraPath = null;
  }
  return cachedSumatraPath;
}

async function printWithSumatra(sumatraPath, pdfPath, printerName, copies) {
  await execFileAsync(sumatraPath, ['-print-to', printerName, '-print-settings', `${copies}x,noscale`, '-silent', pdfPath]);
}

async function printWithLegacyCommand(pdfPath, printerName) {
  await execFileAsync('print', [`/d:${printerName}`, pdfPath]);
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

  // SumatraPDF exits 0 and prints nothing if the PDF path doesn't exist, which looks like a false success.
  if (!fs.existsSync(pdfPath)) {
    throw new Error(`PDF file not found: ${pdfPath}`);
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
