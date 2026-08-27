const axios = require('axios');
const fs = require('fs');
const path = require('path');

/**
 * Downloads audio file from WhatsApp Business API via 360Dialog
 * @param {string} mediaId - The media ID from WhatsApp message
 * @returns {Promise<string>} - Path to downloaded audio file
 */
async function downloadWhatsAppAudio(mediaId) {
  try {
    const apiKey = process.env.D360_API_KEY;
    
    if (!apiKey) {
      throw new Error('D360_API_KEY not configured in .env');
    }

    // Step 1: Get media URL from 360Dialog Cloud API (v2)
    console.log(`  🔗 Fetching media URL for ID: ${mediaId}`);
    const mediaUrlResponse = await axios.get(
      `https://waba-v2.360dialog.io/${mediaId}`,
      {
        headers: {
          'D360-API-KEY': apiKey
        }
      }
    );

    // The returned URL points at Facebook's CDN (lookaside.fbsbx.com);
    // it must be downloaded through 360dialog's proxy host instead.
    const facebookUrl = new URL(mediaUrlResponse.data.url);
    const downloadUrl = `https://waba-v2.360dialog.io${facebookUrl.pathname}${facebookUrl.search}`;
    console.log(`  ✅ Media URL retrieved`);

    // Step 2: Download the actual audio file
    console.log(`  📥 Downloading audio file...`);
    const audioResponse = await axios.get(downloadUrl, {
      headers: {
        'D360-API-KEY': apiKey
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
      console.error('  ❌ 360Dialog API error:', error.response.status, error.response.data);
      throw new Error(`360Dialog API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    } else if (error.request) {
      console.error('  ❌ Network error: No response from 360Dialog API');
      throw new Error('Network error: Could not reach 360Dialog API');
    } else {
      console.error('  ❌ Error downloading audio:', error.message);
      throw error;
    }
  }
}

module.exports = { downloadWhatsAppAudio };
