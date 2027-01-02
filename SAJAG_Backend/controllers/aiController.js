const { validationResult } = require('express-validator');

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const SYSTEM_CONTEXT = `You are SAJAG AI, an intelligent assistant for the National Disaster Management Authority (NDMA) Training Platform. You are an expert in:

- Disaster management and preparedness
- Training program planning and optimization
- Emergency response protocols
- Risk assessment and mitigation strategies
- NDMA policies and guidelines
- Geographic and thematic training coverage analysis

You help users with:
1. Analyzing training gaps and recommending new programs
2. Understanding disaster preparedness best practices
3. Interpreting analytics and statistics
4. Planning training schedules and resource allocation
5. Answering questions about disaster management protocols

Always provide accurate, actionable advice. Format your responses with proper markdown for clarity. Be concise but comprehensive.`;

const describeStats = (stats) => {
  if (!stats) return '';
  const count = (name) => Number(stats[name]) || 0;
  return `\n\nCurrent Platform Statistics:\n- Total Trainings: ${count('totalTrainings')}\n- Total Participants: ${count('totalParticipants')}\n- Active Partners: ${count('activePartners')}\n- States Covered: ${count('statesCovered')}`;
};

const chat = async (req, res) => {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({
      success: false,
      message: 'The assistant is not configured on this server',
    });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }

  const contextInfo = describeStats(req.body.stats);

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY,
      },
      signal: AbortSignal.timeout(50000),
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: SYSTEM_CONTEXT + contextInfo },
            ],
            role: 'user',
          },
          {
            parts: [
              { text: 'I understand. I am SAJAG AI, ready to assist with disaster management training queries. How can I help you today?' },
            ],
            role: 'model',
          },
          {
            parts: [
              { text: req.body.message },
            ],
            role: 'user',
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ],
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || `Gemini answered ${response.status}`);
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return res.status(502).json({ success: false, message: 'No response generated' });
    }

    res.json({ success: true, data: { text } });
  } catch (error) {
    console.error('AI chat error:', error.message);
    res.status(502).json({ success: false, message: 'Failed to generate response' });
  }
};

module.exports = { chat };
