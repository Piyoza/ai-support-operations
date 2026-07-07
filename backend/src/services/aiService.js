import OpenAI from 'openai';

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) return null;
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

export const summarizeRequest = async (title, description) => {
  const client = getClient();
  if (!client) {
    return {
      summary: `Summary: ${title} — ${description.slice(0, 200)}${description.length > 200 ? '...' : ''}`,
      classification: 'General Support',
      suggestedPriority: 'Medium',
      fromAI: false,
    };
  }
  const prompt = `Analyze this support/project request and respond in JSON only with keys: summary (2-3 sentences), classification (category label), suggestedPriority (Low|Medium|High|Critical).

Title: ${title}
Description: ${description}`;

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
  });
  const parsed = JSON.parse(completion.choices[0].message.content);
  return { ...parsed, fromAI: true };
};

export const generateHandoverSummary = async (requests) => {
  const client = getClient();
  const text = requests
    .map((r) => `[${r.requestId}] ${r.title} (${r.status}) - ${r.description?.slice(0, 150)}`)
    .join('\n');

  if (!client) {
    return {
      handoverDocument: `# Handover Summary\n\n${text}\n\n_Generated without AI — set OPENAI_API_KEY for enhanced summaries._`,
      fromAI: false,
    };
  }

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'user',
        content: `Create a professional handover document for the following completed/in-progress requests. Include executive summary, key items, risks, and next steps:\n\n${text}`,
      },
    ],
  });
  return { handoverDocument: completion.choices[0].message.content, fromAI: true };
};
