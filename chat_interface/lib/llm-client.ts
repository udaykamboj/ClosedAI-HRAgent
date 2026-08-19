export async function invokeLLM(systemPrompt: string, userPrompt: string, jsonMode: boolean = false): Promise<string> {
  // Use TokenRouter as a simple default for the Canvas Pipeline
  const apiKey = process.env.TOKENROUTER_API_KEY || process.env.OPENAI_API_KEY || 'sk-v8NoCrajDilDlx1k53N2q8Iwevt3Jv0FLzL6xllGd0Xvi3jV'
  const baseUrl = process.env.TOKENROUTER_BASE_URL || process.env.OPENAI_BASE_URL || 'https://api.tokenrouter.com/v1'
  const model = process.env.TOKENROUTER_MODEL || process.env.OPENAI_MODEL || 'moonshotai/kimi-k3-free'
  
  if (!apiKey) {
    throw new Error('LLM API key not found. Please configure TOKENROUTER_API_KEY or OPENAI_API_KEY.')
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model.replace('openai/', ''),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: jsonMode ? { type: "json_object" } : undefined,
      temperature: 0.1,
    })
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`LLM call failed: ${response.status} ${err}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}
