import { ModelAdapter } from './types';

/** Model abstraction. The engine never depends on an LLM: the deterministic parser in engine/intent.ts is the default.
 *  When ANTHROPIC_API_KEY is set, free text can be interpreted by a model instead, forced into the same schema.
 *  NOT exercised during the build (no key, and it would incur third-party charges). */
export const nullModel: ModelAdapter = { name: 'deterministic', interpret: async () => null };

export function anthropic(key: string, model = process.env.CRATE_MODEL || 'claude-haiku-5-5'): ModelAdapter {
  return {
    name: model,
    async interpret(text, schema) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model, max_tokens: 400, tool_choice: { type: 'tool', name: 'set_intent' },
          tools: [{ name: 'set_intent', description: 'Translate a listening request into structured sequencing options. Never name recordings; the catalogue is resolved elsewhere.', input_schema: schema }],
          messages: [{ role: 'user', content: text }] }),
      });
      if (!r.ok) return null; const j = await r.json();
      return j.content?.find((c: any) => c.type === 'tool_use')?.input ?? null;
    },
  };
}
export const getModel = (): ModelAdapter => (process.env.ANTHROPIC_API_KEY ? anthropic(process.env.ANTHROPIC_API_KEY) : nullModel);
