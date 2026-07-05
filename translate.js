const OpenAI = require('openai');

/**
 * Translates Hebrew text to Thai and English using GPT-4o-mini
 * @param {string} hebrewText - Hebrew text to translate
 * @returns {Promise<{thai: string, english: string}>} - Translations
 */
async function translateText(hebrewText) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY not configured in .env');
    }

    if (!hebrewText || hebrewText.trim() === '') {
      throw new Error('Hebrew text is empty');
    }

    const openai = new OpenAI({
      apiKey: apiKey
    });

    console.log(`  🌐 Sending text to GPT-4o-mini for translation...`);
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a professional translator. Translate the given Hebrew text to both Thai and English. Return the result as a JSON object with "thai" and "english" keys. Maintain the original tone and meaning.'
        },
        {
          role: 'user',
          content: `Translate this Hebrew text to Thai and English:\n\n${hebrewText}`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const responseContent = completion.choices[0].message.content;
    const translations = JSON.parse(responseContent);

    if (!translations.thai || !translations.english) {
      throw new Error('Translation response missing thai or english field');
    }

    console.log(`  ✅ Translation received:`);
    console.log(`     Thai: ${translations.thai.length} characters`);
    console.log(`     English: ${translations.english.length} characters`);

    return {
      thai: translations.thai.trim(),
      english: translations.english.trim()
    };

  } catch (error) {
    if (error.response) {
      console.error('  ❌ OpenAI API error:', error.response.status, error.response.data);
      throw new Error(`OpenAI GPT API error: ${error.response.status}`);
    } else if (error instanceof SyntaxError) {
      console.error('  ❌ Failed to parse JSON response from GPT');
      throw new Error('Invalid JSON response from translation API');
    } else {
      console.error('  ❌ Translation error:', error.message);
      throw error;
    }
  }
}

module.exports = { translateText };
