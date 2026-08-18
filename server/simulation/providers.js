export class MockProvider {
  constructor() { this.name = 'deterministic-test-provider'; this.calls = 0; this.isMock = true; this.records = [] }
  async complete({ response, stage = 'unknown', employeeId = 'system' }) { this.calls += 1; this.records.push({ stage, employeeId, inputTokens: 0, outputTokens: 0 }); return response }
  usage() { return usageSummary(this.records, this.name) }
}

export class OpenAICompatibleProvider {
  constructor({ apiKey, baseUrl = 'https://api.openai.com/v1', model = 'gpt-4.1-mini' }) { this.apiKey = apiKey; this.baseUrl = baseUrl; this.model = model; this.name = `openai-compatible:${model}`; this.calls = 0; this.isMock = false; this.records = [] }
  async complete({ system, prompt, stage = 'unknown', employeeId = 'system' }) {
    this.calls += 1
    const result = await fetch(`${this.baseUrl.replace(/\/$/, '')}/chat/completions`, { method: 'POST', headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: this.model, temperature: 0.7, messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }] }) })
    if (!result.ok) throw new Error(`LLM request failed (${result.status})`)
    const body = await result.json(); const usage = body.usage || {}; this.records.push({ stage, employeeId, inputTokens: usage.prompt_tokens || 0, outputTokens: usage.completion_tokens || 0 }); return body.choices?.[0]?.message?.content || ''
  }
  usage() { return usageSummary(this.records, this.name, this.model) }
}

function usageSummary(records, provider, model = '') {
  const stages = Object.fromEntries(['independent_opinion', 'discussion', 'revised_position', 'may_synthesis'].map((stage) => [stage, records.filter((record) => record.stage === stage).length]))
  const inputTokens = records.reduce((total, record) => total + record.inputTokens, 0); const outputTokens = records.reduce((total, record) => total + record.outputTokens, 0)
  const rates = model === 'gpt-5-mini' ? { input: 0.25, output: 2 } : null
  return { provider, totalCalls: records.length, callsByStage: stages, callsByCharacter: records.reduce((acc, record) => ({ ...acc, [record.employeeId]: (acc[record.employeeId] || 0) + 1 }), {}), inputTokens, outputTokens, totalTokens: inputTokens + outputTokens, estimatedCostUsd: rates ? Number(((inputTokens / 1e6 * rates.input) + (outputTokens / 1e6 * rates.output)).toFixed(6)) : null, estimatedCostNote: rates ? 'Estimate uses configured gpt-5-mini token rates; excludes retries and cache effects.' : 'Cost estimate is available for gpt-5-mini only in V0.' }
}

export function providerFromEnv() { return process.env.OPENAI_API_KEY ? new OpenAICompatibleProvider({ apiKey: process.env.OPENAI_API_KEY, baseUrl: process.env.LLM_BASE_URL, model: process.env.LLM_MODEL }) : new MockProvider() }
