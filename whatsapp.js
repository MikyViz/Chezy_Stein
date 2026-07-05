const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * Downloads audio file from WhatsApp Business API
 * @param {string} mediaId - The media ID from WhatsApp message
 * @returns {Promise<string>} - Path to downloaded audio file
 */
async function downloadWhatsAppAudio(mediaId) {
  try {
    const token = process.env.WHATSAPP_TOKEN;
    
    if (!token) {
      throw new Error('WHATSAPP_TOKEN not configured in .env');
    }

    // Step 1: Get media URL from WhatsApp API
    console.log(`  🔗 Fetching media URL for ID: ${mediaId}`);
    const mediaUrlResponse = await axios.get(
      `https://graph.facebook.com/v19.0/${mediaId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    const mediaUrl = mediaUrlResponse.data.url;
    console.log(`  ✅ Media URL retrieved`);

    // Step 2: Download the actual audio file
    console.log(`  📥 Downloading audio file...`);
    const audioResponse = await axios.get(mediaUrl, {
      headers: {
        'Authorization': `Bearer ${token}`
      },
      responseType: 'arraybuffer'
    });

    // Save to temp directory
    const tmpDir = path.join(process.cwd(), 'tmp');
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }

    const timestamp = Date.now();
    const audioPath = path.join(tmpDir, `voice_${timestamp}.ogg`);
    
    fs.writeFileSync(audioPath, audioResponse.data);
    console.log(`  💾 Audio saved to: ${audioPath}`);

    return audioPath;

  } catch (error) {
    if (error.response) {
      console.error('  ❌ WhatsApp API error:', error.response.status, error.response.data);
      throw new Error(`WhatsApp API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      console.error('  ❌ Network error: No response from WhatsApp API');
      throw new Error('Network error: Could not reach WhatsApp API');
    } else {
      console.error('  ❌ Error downloading audio:', error.message);
      throw error;
    }
  }
}

module.exports = { downloadWhatsAppAudio };
