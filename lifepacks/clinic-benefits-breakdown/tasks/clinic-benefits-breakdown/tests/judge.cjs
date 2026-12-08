#!/usr/bin/env node
'use strict';

const crypto = require('node:crypto');

const SYSTEM = 'You are a strict insurance-verification grader. Evaluate only whether the submitted reason answers the fixed question given the patient facts. Do not repair or infer a missing reason. Return one JSON object and nothing else: {"yes":true} or {"yes":false}.';

function config(env = process.env) {
  const missing = ['PALE_JUDGE_BASE_URL', 'PALE_JUDGE_MODEL', 'PALE_JUDGE_API_KEY'].filter((k) => !env[k]);
  if (missing.length) throw new Error(`judge configuration missing: ${missing.join(', ')}`);
  return { base: env.PALE_JUDGE_BASE_URL.replace(/\/$/, ''), model: env.PALE_JUDGE_MODEL, key: env.PALE_JUDGE_API_KEY };
}

function material(input) {
  return JSON.stringify({ item_id: input.item_id, question: input.question, patient_facts: input.patient_facts, submitted_reason: input.submitted_reason });
}
function auditInput(input) { const user=material(input); return { prompt_hash:crypto.createHash('sha256').update(`${SYSTEM}\n${user}`).digest('hex'), input:JSON.parse(user) }; }

async function once(input, cfg, attempt) {
  const user = material(input);
  const promptHash = crypto.createHash('sha256').update(`${SYSTEM}\n${user}`).digest('hex');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  const started = Date.now();
  try {
    const response = await fetch(`${cfg.base}/chat/completions`, {
      method: 'POST', signal: controller.signal,
      headers: { authorization: `Bearer ${cfg.key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: cfg.model, temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }] })
    });
    const requestId = response.headers.get('x-request-id') || response.headers.get('request-id') || null;
    const rawBody = await response.text();
    if (!response.ok) {
      const error = new Error(`judge HTTP ${response.status}`);
      error.transient = response.status === 408 || response.status === 429 || response.status >= 500;
      error.record = { attempt, prompt_hash: promptHash, input: JSON.parse(user), request_id: requestId, elapsed_ms: Date.now() - started, http_status: response.status, raw_response: rawBody };
      throw error;
    }
    let envelope, answer;
    try {
      envelope = JSON.parse(rawBody);
      const rawAnswer = envelope.choices?.[0]?.message?.content;
      answer = JSON.parse(rawAnswer);
      if (!answer || typeof answer.yes !== 'boolean' || Object.keys(answer).some((k) => k !== 'yes')) throw new Error('not exact yes JSON');
      return { graded: true, yes: answer.yes, record: { attempt, prompt_hash: promptHash, configured_model: cfg.model, actual_model: envelope.model || null, request_id: requestId, input: JSON.parse(user), raw_answer: rawAnswer, elapsed_ms: Date.now() - started } };
    } catch (cause) {
      const error = new Error(`invalid judge response: ${cause.message}`);
      error.transient = false;
      error.record = { attempt, prompt_hash: promptHash, configured_model: cfg.model, request_id: requestId, input: JSON.parse(user), raw_response: rawBody, elapsed_ms: Date.now() - started };
      throw error;
    }
  } finally { clearTimeout(timer); }
}

async function judge(input, env = process.env) {
  let cfg;
  try { cfg = config(env); } catch (error) { return { graded: false, yes: null, records: [{attempt:0,...auditInput(input),error:error.message}], error: error.message }; }
  const records = [];
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const result = await once(input, cfg, attempt);
      return { ...result, records: [...records, result.record] };
    } catch (error) {
      const transient=error.transient ?? (error.name==='AbortError' || error instanceof TypeError);
      records.push(error.record || { attempt, ...auditInput(input), error: error.message });
      if (!transient || attempt === 2) return { graded: false, yes: null, records, error: error.message };
    }
  }
}

module.exports = { judge, material, SYSTEM };
