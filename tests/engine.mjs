// Loads the checker engine straight out of index.html, so the tests run the exact code the page ships.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const HTML_PATH = path.join(ROOT, 'index.html');

export function htmlBlock(id) {
  const html = fs.readFileSync(HTML_PATH, 'utf8');
  const m = html.match(new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)</script>`));
  if (!m) throw new Error(`no <script id="${id}"> in index.html`);
  return m[1];
}

export function loadEngine() {
  const ctx = { console };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(htmlBlock('engine'), ctx, { filename: 'index.html#engine' });
  const FC = ctx.FactCheck;
  // results cross a vm boundary; turn them into plain objects so assert.deepEqual compares values, not prototypes
  const plain = (fn) => (...args) => JSON.parse(JSON.stringify(fn(...args)));
  return { check: plain(FC.check), extract: plain(FC.extract), parseFacts: plain(FC.parseFacts), version: FC.version };
}

export const EXAMPLE_FACTS = () => htmlBlock('example-facts');
export const EXAMPLE_REPLY = () => htmlBlock('example-reply');
