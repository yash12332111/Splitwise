// ── Groq API integration for NLP expense parsing ──────────
//
// Sends a natural language string to Groq and returns a
// structured expense JSON for auto-filling the expense form.
//
// Example inputs:
//   "Pizza 800 split 4 people"
//   "Cab from airport 450 with ravi and priya"
//   "Netflix subscription 199"

export interface ParsedExpense {
  title: string
  amount: number
  category: string
  confidence: number  // 0-1 how confident the parse is
}

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

export async function parseExpenseWithGroq(
  input: string,
  apiKey: string
): Promise<ParsedExpense | null> {
  if (!input.trim() || !apiKey) return null

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: `You are an expense parser. Extract expense details from natural language.
Return ONLY valid JSON with these exact fields:
- "title": string (short descriptive title, max 50 chars)
- "amount": number (numeric amount in rupees, no currency symbols)
- "category": string (one of: general, food, travel, utilities, entertainment, shopping, rent, health, other)
- "confidence": number (0 to 1, how confident you are in the parse)

If you cannot parse the input, return: {"title":"","amount":0,"category":"general","confidence":0}
Do NOT include any text outside the JSON object.`,
          },
          {
            role: 'user',
            content: input,
          },
        ],
        temperature: 0.1,
        max_tokens: 150,
      }),
    })

    if (!response.ok) {
      console.error('[Groq] API error:', response.status, response.statusText)
      return null
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content?.trim()
    if (!content) return null

    // Parse JSON from response (handle potential markdown code blocks)
    const jsonStr = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const parsed = JSON.parse(jsonStr) as ParsedExpense

    // Validate
    if (!parsed.title || parsed.amount <= 0 || parsed.confidence < 0.3) return null

    return {
      title: parsed.title.slice(0, 80),
      amount: Math.round(parsed.amount * 100) / 100,
      category: parsed.category || 'general',
      confidence: parsed.confidence,
    }
  } catch (err) {
    console.error('[Groq] Parse error:', err)
    return null
  }
}
