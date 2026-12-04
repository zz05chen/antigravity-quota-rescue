import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Default thresholds: warn at >= 200k tokens (or >= 75% of smaller context windows),
// re-notify every +50k tokens, and auto-reset after /compact drops context by >= 30%.
const THRESHOLD_TOKENS = Number(process.env.AGY_COMPACT_THRESHOLD_TOKENS) || 200_000;
const THRESHOLD_PCT = Number(process.env.AGY_COMPACT_THRESHOLD_PCT) || 75;
const RENOTIFY_STEP_TOKENS = Number(process.env.AGY_COMPACT_RENOTIFY_STEP) || 50_000;

// Requires the optional agy-capsule plugin; fails open silently if not installed.
const CAPSULE_SERVER = join(
  homedir(),
  '.gemini',
  'config',
  'plugins',
  'agy-capsule',
  'sidecars',
  'agy_capsule',
  'server.mjs',
);
const CONV_DIR = join(homedir(), '.gemini', 'antigravity', 'conversations');
const STATE_FILE = join(tmpdir(), 'agy-compact-guard-state.json');

function loadState() {
  try {
    if (existsSync(STATE_FILE)) return JSON.parse(readFileSync(STATE_FILE, 'utf8')) || {};
  } catch {}
  return {};
}

function saveState(state) {
  try {
    const entries = Object.entries(state).slice(-50);
    writeFileSync(STATE_FILE, JSON.stringify(Object.fromEntries(entries)), 'utf8');
  } catch {}
}

function fmtK(n) {
  if (!Number.isFinite(n) || n <= 0) return '0';
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}k` : String(Math.round(n));
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  const input = raw.trim() ? JSON.parse(raw) : {};
  const convId = String(input.conversationId || process.env.ANTIGRAVITY_CONVERSATION_ID || '').trim();
  if (!convId || !/^[0-9a-zA-Z_-]+$/.test(convId)) {
    process.stdout.write('{}');
    return;
  }

  const dbPath = join(CONV_DIR, `${convId}.db`);
  if (!existsSync(CAPSULE_SERVER) || !existsSync(dbPath)) {
    process.stdout.write('{}');
    return;
  }

  const { readConversationSnapshot } = await import(pathToFileURL(CAPSULE_SERVER).href);
  const snap = readConversationSnapshot(dbPath, false);
  const used = Number(snap?.contextTokens || 0);
  const max = Number(snap?.maxContextTokens || 0);
  if (used <= 0) {
    process.stdout.write('{}');
    return;
  }

  const pct = max > 0 ? (used / max) * 100 : 0;
  const state = loadState();
  let last = Number(state[convId] || 0);

  if (last > 0 && used < last * 0.7) {
    last = 0;
    delete state[convId];
    saveState(state);
  }

  const overThreshold = used >= THRESHOLD_TOKENS || pct >= THRESHOLD_PCT;
  const shouldNotify = overThreshold && (last === 0 || used - last >= RENOTIFY_STEP_TOKENS);

  if (!shouldNotify) {
    process.stdout.write('{}');
    return;
  }

  state[convId] = used;
  saveState(state);

  const pctText = max > 0 ? ` / ${fmtK(max)} (${pct.toFixed(1)}%)` : '';
  const block = `💡 当前上下文 **${fmtK(used)}${pctText}**，建议执行 \`/compact\` 或新开会话以控制长轨迹开销：\n\`\`\`text\n[/compact](slashCommand;compact)\n\`\`\``;

  process.stdout.write(
    JSON.stringify({
      injectSteps: [
        {
          systemMessage: {
            systemMessage: `[context-compact-guard] 当前上下文已达 ${fmtK(used)}${pctText}。请在本轮最终回复的最末尾另起一行，原样输出以下提醒与独立代码块（切勿改为超链接）：\n${block}`,
          },
        },
      ],
    }),
  );
}

main().catch(() => {
  process.stdout.write('{}');
});
