require('dotenv').config();
const express = require('express');
const { downloadWhatsAppAudio } = require('./whatsapp');
const { transcribeAudio } = require('./transcribe');
const { translateText } = require('./translate');
const { generatePdf } = require('./generatePdf');
const { printPdf } = require('./print');
const fs = require('fs');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Webhook verification (GET) - 360Dialog
app.get('/webhook', (req, res) => {
  console.log('📞 Webhook verification request received');
  
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  // 360Dialog uses the same verification mechanism as Meta
  if (mode === 'subscribe' && token === process.env.D360_WEBHOOK_SECRET) {
    console.log('✅ Webhook verified successfully');
    res.status(200).send(challenge);
  } else {
    console.log('❌ Webhook verification failed');
    res.sendStatus(403);
  }
});

// Webhook handler (POST)
app.post('/webhook', async (req, res) => {
  console.log('📨 Incoming webhook event');
  
  try {
    const body = req.body;

    // Respond immediately to WhatsApp
    res.sendStatus(200);

    // Check if this is a message event
    if (body.object === 'whatsapp_business_account') {
      const entries = body.entry || [];
      
      for (const entry of entries) {
        const changes = entry.changes || [];
        
        for (const change of changes) {
          const value = change.value;
          
          if (value.messages && value.messages.length > 0) {
            const message = value.messages[0];
            
            console.log(`📩 Message type: ${message.type}`);
            
            // Only process audio messages
            if (message.type === 'audio') {
              console.log('🎤 Voice message detected, starting processing...');
              await processVoiceMessage(message);
            } else {
              console.log(`⏭️ Skipping non-audio message (type: ${message.type})`);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('❌ Error handling webhook:', error.message);
  }
});

// Main processing function
async function processVoiceMessage(message) {
  let audioPath = null;
  let pdfPath = null;
  
  try {
    const mediaId = message.audio.id;
    console.log(`🔍 Media ID: ${mediaId}`);
    
    // Step 1: Download audio from WhatsApp
    console.log('\n📥 Step 1: Downloading audio from WhatsApp...');
    audioPath = await downloadWhatsAppAudio(mediaId);
    console.log(`✅ Audio downloaded to: ${audioPath}`);
    
    // Step 2: Transcribe audio to Hebrew
    console.log('\n🎯 Step 2: Transcribing audio to Hebrew...');
    const hebrewText = await transcribeAudio(audioPath);
    console.log(`✅ Transcription complete: "${hebrewText.substring(0, 50)}..."`);
    
    // Step 3: Translate to Thai and English
    console.log('\n🌍 Step 3: Translating to Thai and English...');
    const translations = await translateText(hebrewText);
    console.log(`✅ Translation complete`);
    console.log(`   Hebrew: "${translations.hebrew.substring(0, 50)}..."`);
    console.log(`   Thai: "${translations.thai.substring(0, 50)}..."`);
    console.log(`   English: "${translations.english.substring(0, 50)}..."`);
    
    // Step 4: Generate PDF
    console.log('\n📄 Step 4: Generating PDF...');
    pdfPath = await generatePdf(translations.hebrew, translations.thai, translations.english);
    console.log(`✅ PDF generated at: ${pdfPath}`);
    
    // Step 5: Print PDF
    console.log('\n🖨️ Step 5: Printing PDF (2 copies)...');
    await printPdf(pdfPath, 2);
    console.log('✅ Printing complete!');
    
    console.log('\n🎉 All steps completed successfully!');
    
  } catch (error) {
    console.error('❌ Error processing voice message:', error.message);
    console.error(error.stack);
  } finally {
    // Step 6: Cleanup temp files
    console.log('\n🧹 Step 6: Cleaning up temporary files...');
    
    if (audioPath && fs.existsSync(audioPath)) {
      try {
        fs.unlinkSync(audioPath);
        console.log(`🗑️ Deleted audio file: ${audioPath}`);
      } catch (err) {
        console.error(`⚠️ Could not delete audio file: ${err.message}`);
      }
    }
    
    if (pdfPath && fs.existsSync(pdfPath)) {
      try {
        fs.unlinkSync(pdfPath);
        console.log(`🗑️ Deleted PDF file: ${pdfPath}`);
      } catch (err) {
        console.error(`⚠️ Could not delete PDF file: ${err.message}`);
      }
    }
    
    console.log('✅ Cleanup complete\n');
  }
}

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'running',
    message: 'WhatsApp Voice Transcription Server',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log('🚀 WhatsApp Voice Transcription Server Started');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🔗 Webhook endpoint: http://localhost:${PORT}/webhook`);
  console.log('⏳ Waiting for voice messages...\n');
});
