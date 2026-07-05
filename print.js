const { exec } = require('child_process');
const path = require('path');

/**
 * Sends PDF to Windows printer
 * @param {string} pdfPath - Path to PDF file
 * @param {number} copies - Number of copies to print (default: 1)
 * @returns {Promise<void>}
 */
async function printPdf(pdfPath, copies = 1) {
  return new Promise((resolve, reject) => {
    try {
      const printerName = process.env.PRINTER_NAME;
      
      if (!printerName) {
        throw new Error('PRINTER_NAME not configured in .env');
      }

      console.log(`  🖨️ Printer: ${printerName}`);
      console.log(`  📄 File: ${pdfPath}`);
      console.log(`  📋 Copies: ${copies}`);

      // Windows print command
      // Note: The "print" command in Windows may not support copies parameter directly
      // For multiple copies, we'll execute the command multiple times
      
      let completedCopies = 0;
      let errors = [];

      const printSingleCopy = (copyNumber) => {
        return new Promise((res, rej) => {
          const command = `print /d:"${printerName}" "${pdfPath}"`;
          
          console.log(`  🔄 Printing copy ${copyNumber}/${copies}...`);
          
          exec(command, (error, stdout, stderr) => {
            if (error) {
              console.error(`  ⚠️ Error printing copy ${copyNumber}:`, error.message);
              errors.push({ copy: copyNumber, error: error.message });
              rej(error);
            } else {
              console.log(`  ✅ Copy ${copyNumber} sent to printer`);
              if (stdout) console.log(`     Output: ${stdout.trim()}`);
              completedCopies++;
              res();
            }
          });
        });
      };

      // Print copies sequentially
      const printPromises = [];
      for (let i = 1; i <= copies; i++) {
        printPromises.push(printSingleCopy(i));
      }

      Promise.allSettled(printPromises)
        .then((results) => {
          const successful = results.filter(r => r.status === 'fulfilled').length;
          const failed = results.filter(r => r.status === 'rejected').length;

          console.log(`\n  📊 Print Summary:`);
          console.log(`     ✅ Successful: ${successful}/${copies}`);
          
          if (failed > 0) {
            console.log(`     ❌ Failed: ${failed}/${copies}`);
            console.warn(`\n  ⚠️ Some copies failed to print. Check printer status.`);
          }

          if (successful > 0) {
            resolve();
          } else {
            reject(new Error('All print jobs failed'));
          }
        });

    } catch (error) {
      console.error('  ❌ Print error:', error.message);
      reject(error);
    }
  });
}

module.exports = { printPdf };
