const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

/**
 * Transcribes audio file to Hebrew text using OpenAI Whisper
 * @param {string} audioPath - Path to audio file
 * @returns {Promise<string>} - Transcribed Hebrew text
 */
async function transcribeAudio(audioPath) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY not configured in .env');
    }

    if (!fs.existsSync(audioPath)) {
      throw new Error(`Audio file not found: ${audioPath}`);
    }

    console.log(`  🎤 Sending audio to Whisper API...`);

    // The openai SDK's fetch-based upload (both node-fetch and native undici
    // fetch) reliably hits ECONNRESET / duplex errors on this machine during
    // large multipart uploads. axios uses Node's plain http/https module,
    // which doesn't have that problem, so we call the REST endpoint directly.
    const form = new FormData();
    form.append('file', fs.createReadStream(audioPath), path.basename(audioPath));
    form.append('model', 'whisper-1');
    form.append('language', 'he'); // Hebrew
    form.append('response_format', 'text');

    const response = await axios.post(
      'https://api.openai.com/v1/audio/transcriptions',
      form,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          ...form.getHeaders()
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
        timeout: 60 * 1000
      }
    );

    const hebrewText = String(response.data).trim();
    
    if (!hebrewText) {
      throw new Error('Transcription returned empty text');
    }

    console.log(`  ✅ Transcription received (${hebrewText.length} characters)`);
    
    return hebrewText;

  } catch (error) {
    if (error.response) {
      console.error('  ❌ OpenAI API error:', error.response.status, error.response.data);
      throw new Error(`OpenAI Whisper API error: ${error.response.status}`);
    } else if (error.code === 'ENOENT') {
      console.error('  ❌ Audio file not found:', audioPath);
      throw new Error(`Audio file not found: ${audioPath}`);
    } else {
      console.error('  ❌ Transcription error:', error.message, error.cause || '');
      throw error;
    }
  }
}

module.exports = { transcribeAudio };
