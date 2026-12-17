// Устойчивый парсер и авто-восстановитель JSON от ИИ (исправляет пропущенные запятые, неэкранированные кавычки в HTML, переносы строк, LaTeX-слэши, склеенные массивы и обрезанный хвост)

const LATEX_ESCAPE_PREFIXES = [
  'frac', 'forall', 'flat',
  'tan', 'times', 'theta', 'tau', 'text', 'to', 'triangle', 'tg',
  'begin', 'beta', 'bar', 'binom', 'bigcap', 'bigcup',
  'rightarrow', 'rho', 'right',
  'neq', 'ne', 'nabla', 'notin', 'nu', 'natural'
];

export function parseAiJsonLenient(rawInput) {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    throw new Error('Пустой ввод — вставьте JSON от ИИ');
  }

  // 1. Быстрый путь: если JSON изначально идеально валиден
  const trimmed = rawInput.trim();
  try {
    return { data: JSON.parse(trimmed), repaired: false };
  } catch {
    // Переходим к многоступенчатому авто-восстановлению
  }

  // 2. Снимаем markdown-обёртки ```json ... ```, export default и невидимые символы
  let src = trimmed
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/^\s*```(?:json|javascript|js|ts)?\s*$/gim, '')
    .replace(/^```(?:json|javascript|js|ts)?/i, '')
    .replace(/```$/i, '')
    .trim();

  src = src.replace(/^export\s+default\s+/i, '').replace(/;\s*$/, '').trim();

  // Обрезаем вводный текст ИИ до первой '[' или '{'
  const firstArr = src.indexOf('[');
  const firstObj = src.indexOf('{');
  let startIdx = -1;
  if (firstArr !== -1 && firstObj !== -1) startIdx = Math.min(firstArr, firstObj);
  else startIdx = Math.max(firstArr, firstObj);

  if (startIdx > 0) {
    src = src.slice(startIdx);
  } else if (startIdx === -1) {
    throw new Error('В тексте не найден JSON-массив [...] или объект {...}');
  }

  try {
    return { data: JSON.parse(src), repaired: true };
  } catch {
    // Продолжаем глубокий ремонт
  }

  // 3. Лексический ремонт строк, кавычек внутри HTML, комментариев и LaTeX-слэшей
  const stringFixed = repairStringsAndComments(src);

  // 4. Структурный ремонт: склейка нескольких массивов [...][...], пропущенные и висячие запятые, автозакрытие
  const structFixed = repairStructure(stringFixed);

  try {
    return { data: JSON.parse(structFixed), repaired: true };
  } catch (err) {
    throw enrichJsonError(err, structFixed);
  }
}

// Аварийное извлечение всех целых объектов верхнего уровня из повреждённого массива блоков
export function salvageObjectsFromBrokenArray(rawInput) {
  let src = String(rawInput || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/^\s*```(?:json|javascript|js)?\s*$/gim, '');

  src = repairStringsAndComments(src);

  const salvaged = [];
  let depth = 0;
  let objStart = -1;
  let inStr = false;
  let esc = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }

    if (ch === '"') {
      inStr = true;
    } else if (ch === '{') {
      if (depth === 0) objStart = i;
      depth++;
    } else if (ch === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && objStart !== -1) {
          const candidate = repairStructure(src.slice(objStart, i + 1));
          try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === 'object') {
              salvaged.push(parsed);
            }
          } catch {
            // Пропускаем битый фрагмент и продолжаем собирать следующие блоки
          }
          objStart = -1;
        }
      }
    }
  }

  return salvaged;
}

function repairStringsAndComments(src) {
  let out = '';
  const stack = []; // '{' | '['
  let expectingValue = false; // внутри '{' после ':'
  let inString = false;
  let stringRole = 'val'; // 'key' | 'objVal' | 'arrVal'

  const len = src.length;
  let i = 0;

  while (i < len) {
    const ch = src[i];

    if (!inString) {
      // Пропуск однострочных // и многострочных /* */ комментариев
      if (ch === '/' && src[i + 1] === '/') {
        i += 2;
        while (i < len && src[i] !== '\n') i++;
        continue;
      }
      if (ch === '/' && src[i + 1] === '*') {
        i += 2;
        while (i < len && !(src[i] === '*' && src[i + 1] === '/')) i++;
        i += 2;
        continue;
      }

      // Замена «умных» кавычек вне строк, если ИИ использовал их как разделители JSON
      if (ch === '“' || ch === '”') {
        inString = true;
        const top = stack[stack.length - 1];
        stringRole = top === '{' ? (expectingValue ? 'objVal' : 'key') : 'arrVal';
        out += '"';
        i++;
        continue;
      }

      if (ch === '"') {
        inString = true;
        const top = stack[stack.length - 1];
        stringRole = top === '{' ? (expectingValue ? 'objVal' : 'key') : 'arrVal';
        out += '"';
        i++;
        continue;
      }

      if (ch === '{') {
        stack.push('{');
        expectingValue = false;
        out += ch;
        i++;
        continue;
      }
      if (ch === '[') {
        stack.push('[');
        out += ch;
        i++;
        continue;
      }
      if (ch === '}') {
        if (stack[stack.length - 1] === '{') stack.pop();
        expectingValue = stack[stack.length - 1] === '{' ? false : expectingValue;
        out += ch;
        i++;
        continue;
      }
      if (ch === ']') {
        if (stack[stack.length - 1] === '[') stack.pop();
        if (stack[stack.length - 1] === '{') expectingValue = false;
        out += ch;
        i++;
        continue;
      }
      if (ch === ':') {
        if (stack[stack.length - 1] === '{') expectingValue = true;
        out += ch;
        i++;
        continue;
      }
      if (ch === ',') {
        if (stack[stack.length - 1] === '{') expectingValue = false;
        out += ch;
        i++;
        continue;
      }

      out += ch;
      i++;
      continue;
    }

    // --- ВНУТРИ СТРОКИ "..." ---
    if (ch === '\\') {
      const next = src[i + 1];
      if (next === undefined) {
        out += '\\\\';
        i++;
        continue;
      }
      if (next === '"' || next === '\\' || next === '/') {
        out += '\\' + next;
        i += 2;
        continue;
      }
      if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) {
        out += src.slice(i, i + 6);
        i += 6;
        continue;
      }
      if ('bfnrt'.includes(next)) {
        // Проверяем, не является ли это LaTeX-командой с одинарным слэшем (\frac, \tan, \begin, \rightarrow, \neq)
        const aheadWord = src.slice(i + 1, i + 14);
        const isLatexCmd = LATEX_ESCAPE_PREFIXES.some(
          (pref) => aheadWord.startsWith(pref) && !/[a-zA-Z]/.test(aheadWord[pref.length] || '')
        );
        if (isLatexCmd) {
          out += '\\\\' + next;
          i += 2;
          continue;
        }
        out += '\\' + next;
        i += 2;
        continue;
      }
      // Любой другой невалидный в JSON escape (например \sqrt, \pi, \cos, \in, \mathbb) -> удваиваем слэш
      out += '\\\\' + next;
      i += 2;
      continue;
    }

    // Сырые управляющие символы переноса строки и табуляции внутри JSON-строки
    if (ch === '\r') {
      i++;
      continue;
    }
    if (ch === '\n') {
      out += '\\n';
      i++;
      continue;
    }
    if (ch === '\t') {
      out += '\\t';
      i++;
      continue;
    }

    if (ch === '"') {
      if (isRealClosingQuote(src, i, stringRole)) {
        inString = false;
        if (stringRole === 'objVal' && stack[stack.length - 1] === '{') {
          expectingValue = false;
        }
        out += '"';
      } else {
        // Неэкранированная кавычка внутри HTML/текста (например class="tag" или слово "утварь")
        out += '\\"';
      }
      i++;
      continue;
    }

    out += ch;
    i++;
  }

  if (inString) {
    out += '"';
  }

  return out;
}

function skipWs(src, idx) {
  let k = idx;
  while (k < src.length && /\s/.test(src[k])) k++;
  return k;
}

// Проверяет, следует ли за позицией idx структура вида `"asciiKey" : <начало JSON-значения>`
function looksLikeJsonKeyProperty(src, idx) {
  let k = skipWs(src, idx);
  if (src[k] !== '"' && src[k] !== '“') return false;
  const keyStart = k + 1;
  k++;
  while (k < src.length) {
    if (src[k] === '\\') {
      k += 2;
      continue;
    }
    if (src[k] === '\n' || src[k] === '\r') return false;
    if (src[k] === '"' || src[k] === '”') break;
    k++;
  }
  if (src[k] !== '"' && src[k] !== '”') return false;
  const keyName = src.slice(keyStart, k).trim();
  if (!/^[a-zA-Z_$][a-zA-Z0-9_$-]{0,48}$/.test(keyName)) return false;

  const afterKey = skipWs(src, k + 1);
  if (src[afterKey] !== ':') return false;
  const afterColon = skipWs(src, afterKey + 1);
  const vCh = src[afterColon];
  return Boolean(vCh && ('"{[tfn-0123456789'.includes(vCh) || vCh === '“'));
}

function isRealClosingQuote(src, quoteIdx, role) {
  const nextIdx = skipWs(src, quoteIdx + 1);
  if (nextIdx >= src.length) return true;

  const nextCh = src[nextIdx];
  const hasNewlineBetween = src.slice(quoteIdx + 1, nextIdx).includes('\n');

  // Случай двойной кавычки на конце фразы: `"html": "Это слово "утварь""}` -> первая `"` внутренняя, вторая закрывающая
  if (nextCh === '"' && !hasNewlineBetween) {
    const afterSecond = skipWs(src, nextIdx + 1);
    const ch2 = src[afterSecond];
    if (!ch2 || ',}]'.includes(ch2)) {
      return false;
    }
  }

  if (role === 'key') {
    return nextCh === ':';
  }

  if (role === 'objVal') {
    if (nextCh === '}') return true;
    if (nextCh === ',') {
      const afterComma = skipWs(src, nextIdx + 1);
      if (src[afterComma] === '}') return true; // trailing comma
      return looksLikeJsonKeyProperty(src, afterComma);
    }
    // Если ИИ забыл запятую между полями объекта на новой строке: `"label": "Итог"\n "html": "..."`
    if (hasNewlineBetween && looksLikeJsonKeyProperty(src, nextIdx)) {
      return true;
    }
    return false;
  }

  // role === 'arrVal'
  if (nextCh === ']') return true;
  if (nextCh === ',') {
    const afterComma = skipWs(src, nextIdx + 1);
    const ac = src[afterComma];
    return Boolean(ac && ('"{[]tfn-0123456789'.includes(ac) || ac === '“'));
  }
  if (hasNewlineBetween && ('"{['.includes(nextCh) || nextCh === ']')) {
    return true;
  }
  return false;
}

function repairStructure(src) {
  // Токенизируем верхнеуровневые сегменты: строки "..." остаются неприкосновенными, чиним только разделители между ними
  const tokens = [];
  let i = 0;
  const len = src.length;

  while (i < len) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      while (j < len) {
        if (src[j] === '\\') {
          j += 2;
          continue;
        }
        if (src[j] === '"') {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: 'str', raw: src.slice(i, j) });
      i = j;
      continue;
    }
    if ('{}[]:,'.includes(ch)) {
      tokens.push({ kind: ch, raw: ch });
      i++;
      continue;
    }
    // Числа, true, false, null или случайный мусорный текст от ИИ
    let j = i;
    while (j < len && !/[\s"{}[\]:,]/.test(src[j])) j++;
    const word = src.slice(i, j);
    if (/^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)$/.test(word)) {
      tokens.push({ kind: 'prim', raw: word });
    }
    // Если ИИ вставил случайное слово-разделитель вне строк (напр. "Продолжение" между кусками), просто игнорируем его
    i = j;
  }

  if (!tokens.length) return src;

  // Если скопированы два отдельных корневых массива `[ ... ]` и `[ ... ]` (при нажатии «Продолжи» в ИИ) — склеиваем их в один!
  const mergedTokens = mergeConcatenatedRootArrays(tokens);

  // Удаляем дублирующиеся запятые `,,`, запятые сразу после `[` или `{`, и висячие запятые перед `}` / `]`
  // И автоматически вставляем пропущенные запятые между элементами массива / полями объекта!
  const out = [];
  const stack = [];

  const isValueEnd = (k) => k === 'str' || k === 'prim' || k === '}' || k === ']';
  const isValueStart = (k) => k === 'str' || k === 'prim' || k === '{' || k === '[';

  for (let t = 0; t < mergedTokens.length; t++) {
    const tok = mergedTokens[t];
    const prev = out[out.length - 1];

    // Игнорируем лишний мусор после полного закрытия корневой структуры
    if (out.length > 0 && stack.length === 0) {
      break;
    }

    if (tok.kind === ',') {
      if (!prev || prev.kind === ',' || prev.kind === '{' || prev.kind === '[' || prev.kind === ':') {
        continue;
      }
      out.push(tok);
      continue;
    }

    if (tok.kind === '}' || tok.kind === ']') {
      // Убираем висячую запятую перед закрывающей скобкой
      if (prev && prev.kind === ',') {
        out.pop();
      }
      if (stack.length > 0) {
        const expected = stack[stack.length - 1] === '{' ? '}' : ']';
        if (tok.kind === expected) {
          stack.pop();
          out.push(tok);
        }
      }
      continue;
    }

    // Если закончилось одно значение и сразу без `,` и без `:` начинается следующее — вставляем пропущенную запятую!
    if (prev && isValueEnd(prev.kind) && isValueStart(tok.kind)) {
      const nextAfterTok = mergedTokens[t + 1];
      const inObj = stack[stack.length - 1] === '{';

      // Если внутри объекта две строки подряд и вторая НЕ является ключом (`"key":`), склеиваем их в одну строку
      if (inObj && prev.kind === 'str' && tok.kind === 'str' && nextAfterTok?.kind !== ':') {
        prev.raw = prev.raw.slice(0, -1) + '\\" ' + tok.raw.slice(1);
        continue;
      }

      if (!inObj || (tok.kind === 'str' && nextAfterTok?.kind === ':')) {
        out.push({ kind: ',', raw: ',' });
      }
    }

    if (tok.kind === '{' || tok.kind === '[') {
      stack.push(tok.kind);
    }

    out.push(tok);
  }

  // Если ответ ИИ оборвался на лимите токенов — аккуратно закрываем открытые структуры
  while (out.length && (out[out.length - 1].kind === ',' || out[out.length - 1].kind === ':')) {
    const popped = out.pop();
    if (popped.kind === ':' && out.length && out[out.length - 1].kind === 'str' && stack[stack.length - 1] === '{') {
      // Удаляем оборванный ключ без значения
      out.pop();
      if (out.length && out[out.length - 1].kind === ',') out.pop();
    }
  }
  while (stack.length > 0) {
    const open = stack.pop();
    out.push({ kind: open === '{' ? '}' : ']', raw: open === '{' ? '}' : ']' });
  }

  return out.map((x) => x.raw).join('');
}

function mergeConcatenatedRootArrays(tokens) {
  if (tokens[0]?.kind !== '[') return tokens;

  let depth = 0;
  const rootCloseIndices = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].kind === '[' || tokens[i].kind === '{') depth++;
    else if (tokens[i].kind === ']' || tokens[i].kind === '}') {
      depth--;
      if (depth === 0 && tokens[i].kind === ']') {
        rootCloseIndices.push(i);
      }
    }
  }

  if (rootCloseIndices.length <= 1) return tokens;

  // Проверяем, идут ли несколько корневых массивов `[...]` подряд
  const result = [];
  depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    if (tk.kind === '[' && depth === 0 && result.length > 0) {
      // Вместо открытия второго корневого массива ставим запятую в общий массив
      if (result[result.length - 1]?.kind !== ',' && result[result.length - 1]?.kind !== '[') {
        result.push({ kind: ',', raw: ',' });
      }
      depth++;
      continue;
    }
    if (tk.kind === ']' && depth === 1 && i < rootCloseIndices[rootCloseIndices.length - 1]) {
      // Пропускаем промежуточное закрытие корневого массива
      depth--;
      continue;
    }

    if (tk.kind === '[' || tk.kind === '{') depth++;
    else if (tk.kind === ']' || tk.kind === '}') depth--;
    result.push(tk);
  }
  return result;
}

function enrichJsonError(err, text) {
  const msg = String(err?.message || err);
  const posMatch = msg.match(/position\s+(\d+)/i);
  if (!posMatch) return new Error(msg);

  const pos = Number(posMatch[1]);
  const start = Math.max(0, pos - 45);
  const end = Math.min(text.length, pos + 45);
  const snippet = text.slice(start, end).replace(/\s+/g, ' ');
  return new Error(`Синтаксис около фрагмента: «...${snippet}...»`);
}
