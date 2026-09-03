const OpenAI = require('openai');

/**
 * Translates Hebrew text to Thai and English using Groq (Llama 3.3 70B)
 * @param {string} hebrewText - Hebrew text to translate
 * @returns {Promise<{thai: string, english: string}>} - Translations
 */
async function translateText(hebrewText) {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      throw new Error('GROQ_API_KEY not configured in .env');
    }

    if (!hebrewText || hebrewText.trim() === '') {
      throw new Error('Hebrew text is empty');
    }

    // Groq exposes an OpenAI-compatible API, so we reuse the openai SDK with a custom base URL
    const openai = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://api.groq.com/openai/v1'
    });

    console.log(`  🌐 Sending text to Groq (GPT-OSS 120B) for translation...`);

    const completion = await openai.chat.completions.create({
      model: 'openai/gpt-oss-120b',
      messages: [
        {
          role: 'system',
          content: `You are a professional translator specializing in food/produce orders dictated by voice.

Translate the given Hebrew text to both Thai and English, and also reformat the original Hebrew text (same wording, no translation for this field). Return the result as a JSON object with "hebrew", "thai" and "english" keys.

The text is a produce order: a short header (sender name, date) followed by a list of items, each item consisting of a quantity, unit, and product name, in any spoken order or phrasing (e.g. "12 units of parsley", "parsley - 12 units", "12 parsley" all mean the same thing).

Formatting rules for ALL THREE of "hebrew", "thai" and "english" output:
1. Put the header (name/date info) on its own first line.
2. Leave one blank line after the header.
3. Put EACH item on its own separate line (join lines with "\\n" in the JSON string value — do not use commas to separate items).
4. Normalize each item line to the format: "<quantity> <unit> <product name>" (add "(to be supplied)" or similar note only if explicitly mentioned).
5. Do not merge multiple items onto one line, and do not split a single item across two lines.
6. Keep the tone neutral and businesslike — this is a printed order slip.
7. For "hebrew", do NOT translate — only reformat the original wording into this line-per-item structure.`
        },
        {
          role: 'user',
          content: `Translate this Hebrew produce order to Thai and English, formatted as instructed:\n\n${hebrewText}`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2
    });

    const responseContent = completion.choices[0].message.content;
    const translations = JSON.parse(responseContent);

    if (!translations.thai || !translations.english) {
      throw new Error('Translation response missing thai or english field');
    }

    // Hebrew formatting is a nice-to-have — if the model didn't return it
    // for some reason, fall back to the original raw transcription rather
    // than failing the whole request.
    const hebrewFormatted = translations.hebrew && translations.hebrew.trim()
      ? translations.hebrew.trim()
      : hebrewText.trim();

    console.log(`  ✅ Translation received:`);
    console.log(`     Hebrew: ${hebrewFormatted.length} characters`);
    console.log(`     Thai: ${translations.thai.length} characters`);
    console.log(`     English: ${translations.english.length} characters`);

    return {
      hebrew: hebrewFormatted,
      thai: translations.thai.trim(),
      english: translations.english.trim()
    };

  } catch (error) {
    if (error.response) {
      console.error('  ❌ Groq API error:', error.response.status, error.response.data);
      throw new Error(`Groq API error: ${error.response.status}`);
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