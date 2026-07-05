const OpenAI = require('openai');
const fs = require('fs');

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

    const openai = new OpenAI({
      apiKey: apiKey
    });

    console.log(`  🎤 Sending audio to Whisper API...`);
    
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: 'whisper-1',
      language: 'he', // Hebrew
      response_format: 'text'
    });

    const hebrewText = transcription.trim();
    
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
      console.error('  ❌ Transcription error:', error.message);
      throw error;
    }
  }
}

module.exports = { transcribeAudio };
