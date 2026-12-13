import { NextRequest, NextResponse } from 'next/server';
import { getModel } from '../../../providers/model';

const SCHEMA = { type: 'object', properties: {
  objective: { type: 'string', enum: ['groove', 'up', 'down', 'cross', 'history', 'samples', 'producers', 'musicians', 'era', 'eras', 'unfamiliar', 'dancefloor'] },
  energy: { type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2 }, era: { type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2 },
  tagsPlus: { type: 'array', items: { type: 'string' } }, tagsMinus: { type: 'array', items: { type: 'string' } },
  entityNames: { type: 'array', items: { type: 'string' }, description: 'Artists, records or scenes the listener named. Do not add any they did not name.' },
  depthDelta: { type: 'number' }, mode: { type: 'string', enum: ['flow', 'album'] } } };

/** POST { text } -> { intent } from the configured model, or 501 so the client falls back to the deterministic parser. */
export async function POST(req: NextRequest) {
  const { text } = await req.json().catch(() => ({ text: '' })); const model = getModel();
  if (model.name === 'deterministic' || !text) return NextResponse.json({ mode: 'deterministic' }, { status: 501 });
  const t0 = Date.now(); const intent = await model.interpret(String(text).slice(0, 500), SCHEMA);
  console.log(JSON.stringify({ level: 'info', at: 'api/interpret', model: model.name, ms: Date.now() - t0, ok: !!intent }));
  return intent ? NextResponse.json({ intent, model: model.name }) : NextResponse.json({ mode: 'deterministic' }, { status: 502 });
}
