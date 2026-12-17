// Офлайн-конвертер LaTeX-формул в нативный W3C MathML (работает в Safari iOS и Chrome без внешних CDN)
import { escapeHtml } from './helpers.js';

const SYMBOLS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε',
  zeta: 'ζ', eta: 'η', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ',
  sigma: 'σ', tau: 'τ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Delta: 'Δ', Gamma: 'Γ', Lambda: 'Λ', Omega: 'Ω', Phi: 'Φ', Pi: 'Π', Sigma: 'Σ',
  pm: '±', mp: '∓', cdot: '·', times: '×', div: '÷',
  le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡',
  in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩', emptyset: '∅',
  infty: '∞', partial: '∂', nabla: '∇', forall: '∀', exists: '∃',
  rightarrow: '→', to: '→', Rightarrow: '⇒', iff: '⇔', Leftarrow: '⇐',leftrightarrow: '↔',
  angle: '∠', triangle: '△', perp: '⊥', parallel: '∥', circ: '°'
};

const FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'tg', 'ctg', 'cot', 'arcsin', 'arccos', 'arctan', 'arctg',
  'ln', 'lg', 'log', 'lim', 'max', 'min', 'det'
]);

const BLACKBOARD = { Z: 'ℤ', R: 'ℝ', N: 'ℕ', Q: 'ℚ', C: 'ℂ' };

export function latexToMathML(latex = '', displayMode = false) {
  const src = String(latex || '').trim();
  if (!src) return '';
  try {
    const tokens = tokenizeLatex(src);
    const cursor = { pos: 0 };
    const inner = parseExpression(tokens, cursor, null);
    const disp = displayMode ? ' display="block"' : '';
    return `<math xmlns="http://www.w3.org/1998/Math/MathML"${disp}><mrow>${inner}</mrow></math>`;
  } catch {
    return `<code class="math-fallback">${escapeHtml(src)}</code>`;
  }
}

// Рендерит текст, заменяя $$...$$ и $...$ на нативный MathML, а остальной текст безопасно экранируя
export function renderRichTextWithMath(text = '') {
  const raw = String(text ?? '');
  if (!raw.includes('$')) return escapeHtml(raw);

  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIdx = 0;
  let out = '';
  let match;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIdx) {
      out += escapeHtml(raw.slice(lastIdx, match.index));
    }
    if (match[1] !== undefined) {
      out += `<span class="math-block-inline">${latexToMathML(match[1], true)}</span>`;
    } else if (match[2] !== undefined) {
      out += `<span class="math-inline">${latexToMathML(match[2], false)}</span>`;
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < raw.length) {
    out += escapeHtml(raw.slice(lastIdx));
  }
  return out;
}

function tokenizeLatex(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '\\') {
      if (src[i + 1] === '\\') {
        tokens.push({ type: 'newline' });
        i += 2;
        continue;
      }
      if (src[i + 1] && !/[a-zA-Z]/.test(src[i + 1])) {
        tokens.push({ type: 'esc', value: src[i + 1] });
        i += 2;
        continue;
      }
      let j = i + 1;
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
      tokens.push({ type: 'cmd', value: src.slice(i + 1, j) });
      i = j;
      continue;
    }
    if ('{}^_&'.includes(ch)) {
      tokens.push({ type: ch });
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.,]/.test(src[j])) j++;
      tokens.push({ type: 'num', value: src.slice(i, j) });
      i = j;
      continue;
    }
    if (/[a-zA-Zа-яА-ЯёЁ]/.test(ch)) {
      tokens.push({ type: 'ident', value: ch });
      i++;
      continue;
    }
    tokens.push({ type: 'op', value: ch });
    i++;
  }
  return tokens;
}

function parseGroupOrAtom(tokens, cursor) {
  const tok = tokens[cursor.pos];
  if (!tok) return '<mrow></mrow>';
  if (tok.type === '{') {
    cursor.pos++;
    const content = parseExpression(tokens, cursor, '}');
    if (tokens[cursor.pos]?.type === '}') cursor.pos++;
    return `<mrow>${content}</mrow>`;
  }
  return parseSingleAtom(tokens, cursor);
}

function readRawBraceText(tokens, cursor) {
  if (tokens[cursor.pos]?.type !== '{') return '';
  cursor.pos++;
  let str = '';
  let depth = 1;
  while (cursor.pos < tokens.length && depth > 0) {
    const t = tokens[cursor.pos++];
    if (t.type === '{') {
      depth++;
      str += '{';
    } else if (t.type === '}') {
      depth--;
      if (depth > 0) str += '}';
    } else {
      str += t.value || t.type;
    }
  }
  return str;
}

function parseCasesEnvironment(tokens, cursor, envName) {
  const rows = [];
  let currentCells = [];
  let cellParts = [];

  while (cursor.pos < tokens.length) {
    const t = tokens[cursor.pos];
    if (t.type === 'cmd' && t.value === 'end') {
      cursor.pos++;
      readRawBraceText(tokens, cursor);
      break;
    }
    if (t.type === 'newline') {
      cursor.pos++;
      currentCells.push(`<mtd columnalign="left"><mrow>${cellParts.join('')}</mrow></mtd>`);
      rows.push(`<mtr>${currentCells.join('')}</mtr>`);
      currentCells = [];
      cellParts = [];
      continue;
    }
    if (t.type === '&') {
      cursor.pos++;
      currentCells.push(`<mtd columnalign="left"><mrow>${cellParts.join('')}</mrow></mtd>`);
      cellParts = [];
      continue;
    }
    cellParts.push(parseAtomWithScripts(tokens, cursor));
  }

  if (cellParts.length || currentCells.length) {
    currentCells.push(`<mtd columnalign="left"><mrow>${cellParts.join('')}</mrow></mtd>`);
    rows.push(`<mtr>${currentCells.join('')}</mtr>`);
  }

  const openFence = envName === 'cases' ? '{' : envName === 'pmatrix' ? '(' : '[';
  const closeFence = envName === 'cases' ? '' : envName === 'pmatrix' ? ')' : ']';

  return `<mrow><mo stretchy="true">${openFence}</mo><mtable>${rows.join('')}</mtable>${closeFence ? `<mo stretchy="true">${closeFence}</mo>` : ''}</mrow>`;
}

function parseSingleAtom(tokens, cursor) {
  const tok = tokens[cursor.pos];
  if (!tok) return '';

  if (tok.type === '{') {
    return parseGroupOrAtom(tokens, cursor);
  }

  cursor.pos++;

  if (tok.type === 'num') {
    return `<mn>${escapeHtml(tok.value)}</mn>`;
  }
  if (tok.type === 'ident') {
    return `<mi>${escapeHtml(tok.value)}</mi>`;
  }
  if (tok.type === 'op') {
    const val = tok.value === '-' ? '−' : tok.value;
    return `<mo>${escapeHtml(val)}</mo>`;
  }
  if (tok.type === 'esc') {
    if (tok.value === ',' || tok.value === ';' || tok.value === ' ') return `<mspace width="0.22em"/>`;
    return `<mo>${escapeHtml(tok.value)}</mo>`;
  }
  if (tok.type === 'cmd') {
    const cmd = tok.value;
    if (cmd === 'frac' || cmd === 'dfrac') {
      const num = parseGroupOrAtom(tokens, cursor);
      const den = parseGroupOrAtom(tokens, cursor);
      return `<mfrac>${num}${den}</mfrac>`;
    }
    if (cmd === 'sqrt') {
      if (tokens[cursor.pos]?.type === 'op' && tokens[cursor.pos]?.value === '[') {
        cursor.pos++;
        const degParts = [];
        while (cursor.pos < tokens.length && !(tokens[cursor.pos].type === 'op' && tokens[cursor.pos].value === ']')) {
          degParts.push(parseAtomWithScripts(tokens, cursor));
        }
        if (tokens[cursor.pos]?.value === ']') cursor.pos++;
        const rad = parseGroupOrAtom(tokens, cursor);
        return `<mroot>${rad}<mrow>${degParts.join('')}</mrow></mroot>`;
      }
      const rad = parseGroupOrAtom(tokens, cursor);
      return `<msqrt>${rad}</msqrt>`;
    }
    if (cmd === 'vec' || cmd === 'overline' || cmd === 'bar') {
      const base = parseGroupOrAtom(tokens, cursor);
      const accent = cmd === 'vec' ? '→' : '¯';
      return `<mover>${base}<mo>${accent}</mo></mover>`;
    }
    if (cmd === 'mathbb') {
      const letter = readRawBraceText(tokens, cursor);
      return `<mi>${escapeHtml(BLACKBOARD[letter] || letter)}</mi>`;
    }
    if (cmd === 'text' || cmd === 'mathrm') {
      const txt = readRawBraceText(tokens, cursor);
      return `<mtext>${escapeHtml(txt)}</mtext>`;
    }
    if (cmd === 'left' || cmd === 'right') {
      const delim = tokens[cursor.pos];
      if (!delim) return '';
      cursor.pos++;
      const val = delim.value || delim.type;
      if (val === '.') return '';
      return `<mo stretchy="true">${escapeHtml(val)}</mo>`;
    }
    if (cmd === 'begin') {
      const envName = readRawBraceText(tokens, cursor);
      return parseCasesEnvironment(tokens, cursor, envName);
    }
    if (cmd === 'sum' || cmd === 'int' || cmd === 'prod') {
      const sym = cmd === 'sum' ? '∑' : cmd === 'int' ? '∫' : '∏';
      return `<mo>${sym}</mo>`;
    }
    if (FUNCTIONS.has(cmd)) {
      return `<mi mathvariant="normal">${escapeHtml(cmd)}</mi>`;
    }
    if (SYMBOLS[cmd]) {
      const ch = SYMBOLS[cmd];
      const tag = /[α-ωΑ-Ω]/.test(ch) ? 'mi' : 'mo';
      return `<${tag}>${ch}</${tag}>`;
    }
    return `<mi>${escapeHtml(cmd)}</mi>`;
  }

  return '';
}

function parseAtomWithScripts(tokens, cursor) {
  let base = parseSingleAtom(tokens, cursor);
  let sub = null;
  let sup = null;

  while (cursor.pos < tokens.length) {
    const next = tokens[cursor.pos];
    if (next.type === '_' && sub === null) {
      cursor.pos++;
      sub = parseGroupOrAtom(tokens, cursor);
    } else if (next.type === '^' && sup === null) {
      cursor.pos++;
      sup = parseGroupOrAtom(tokens, cursor);
    } else {
      break;
    }
  }

  if (sub !== null && sup !== null) {
    return `<msubsup>${base}${sub}${sup}</msubsup>`;
  }
  if (sub !== null) {
    return `<msub>${base}${sub}</msub>`;
  }
  if (sup !== null) {
    return `<msup>${base}${sup}</msup>`;
  }
  return base;
}

function parseExpression(tokens, cursor, stopType) {
  const parts = [];
  while (cursor.pos < tokens.length) {
    const tok = tokens[cursor.pos];
    if (stopType && tok.type === stopType) break;
    if (tok.type === '}') break;
    if (tok.type === 'cmd' && tok.value === 'end') break;
    parts.push(parseAtomWithScripts(tokens, cursor));
  }
  return parts.join('');
}
