const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generates PDF with Hebrew (RTL), Thai, and English text
 * @param {string} hebrewText - Original Hebrew text
 * @param {string} thaiText - Thai translation
 * @param {string} englishText - English translation
 * @returns {Promise<string>} - Path to generated PDF file
 */
async function generatePdf(hebrewText, thaiText, englishText) {
  return new Promise((resolve, reject) => {
    try {
      // Create tmp directory if it doesn't exist
      const tmpDir = path.join(process.cwd(), 'tmp');
      if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
      }

      const timestamp = Date.now();
      const pdfPath = path.join(tmpDir, `transcription_${timestamp}.pdf`);

      console.log(`  📝 Creating PDF document...`);

      // Create PDF document
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50
        }
      });

      // Pipe to file
      const writeStream = fs.createWriteStream(pdfPath);
      doc.pipe(writeStream);

      // Font paths
      const fontsDir = path.join(process.cwd(), 'fonts');
      const hebrewFont = path.join(fontsDir, 'NotoSansHebrew-Regular.ttf');
      const thaiFont = path.join(fontsDir, 'NotoSansThai-Regular.ttf');
      const latinFont = path.join(fontsDir, 'NotoSans-Regular.ttf');

      // Check if fonts exist
      if (!fs.existsSync(hebrewFont)) {
        throw new Error(`Hebrew font not found: ${hebrewFont}`);
      }
      if (!fs.existsSync(thaiFont)) {
        throw new Error(`Thai font not found: ${thaiFont}`);
      }
      if (!fs.existsSync(latinFont)) {
        throw new Error(`Latin font not found: ${latinFont}`);
      }

      // Register fonts
      doc.registerFont('Hebrew', hebrewFont);
      doc.registerFont('Thai', thaiFont);
      doc.registerFont('Latin', latinFont);

      // Get current date and time
      const now = new Date();
      const dateStr = now.toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      });
      const timeStr = now.toLocaleTimeString('en-GB', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });

      // Title
      doc.font('Latin')
         .fontSize(16)
         .text(`Voice Message Transcription - ${dateStr} ${timeStr}`, {
           align: 'center'
         });

      doc.moveDown(1.5);

      // Hebrew section (RTL)
      doc.fontSize(14)
         .font('Latin')
         .text('עברית (Hebrew Original):', {
           underline: true
         });

      doc.moveDown(0.5);

      doc.fontSize(12)
         .font('Hebrew')
         .text(hebrewText, {
           align: 'right',
           features: ['rtla'] // Enable RTL
         });

      doc.moveDown(2);

      // Thai section
      doc.fontSize(14)
         .font('Latin')
         .text('ภาษาไทย (Thai Translation):', {
           underline: true
         });

      doc.moveDown(0.5);

      doc.fontSize(12)
         .font('Thai')
         .text(thaiText, {
           align: 'left'
         });

      doc.moveDown(2);

      // English section
      doc.fontSize(14)
         .font('Latin')
         .text('English Translation:', {
           underline: true
         });

      doc.moveDown(0.5);

      doc.fontSize(12)
         .font('Latin')
         .text(englishText, {
           align: 'left'
         });

      // Footer (temporarily zero out bottom margin - it sits inside the margin
      // area, which would otherwise make PDFKit auto-add a blank page for it)
      const originalBottomMargin = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc.fontSize(8)
         .font('Latin')
         .text('Generated automatically by WhatsApp Voice Transcription System', 50, doc.page.height - 40, {
           align: 'center',
           width: doc.page.width - 100
         });
      doc.page.margins.bottom = originalBottomMargin;

      // Finalize PDF
      doc.end();

      // Wait for file to be written
      writeStream.on('finish', () => {
        console.log(`  ✅ PDF created successfully: ${pdfPath}`);
        resolve(pdfPath);
      });

      writeStream.on('error', (error) => {
        console.error('  ❌ Error writing PDF file:', error.message);
        reject(error);
      });

    } catch (error) {
      console.error('  ❌ PDF generation error:', error.message);
      reject(error);
    }
  });
}

module.exports = { generatePdf };
