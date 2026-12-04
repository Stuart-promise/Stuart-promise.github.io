import katex from './vendor/katex/katex.mjs';
import './vendor/katex/contrib/mhchem.mjs';

function node(tag, text) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  return el;
}

function formula(source, display, complete) {
  const el = node('span');
  el.className = display ? 'answer-equation' : 'answer-inline';
  try {
    if (!complete || !source || source.length > 6000) throw new Error();
    const options = {
      displayMode: display, output: 'htmlAndMathml',
      strict: 'ignore', throwOnError: true, trust: false,
      maxSize: 7, maxExpand: 300, macros: {}
    };
    // TeX ignores ordinary newlines. Keep the model's step breaks in
    // simple chains of equalities, leaving explicit environments alone.
    if (display && !/\\begin|\\end|\\\\|&|%/.test(source)) {
      const lines = source.split(/\n\s*(?==)/);
      if (lines.length > 1 && lines.length <= 32 &&
          lines.every(line => !line.includes('\n') && line.split('{').length === line.split('}').length)) {
        try {
          katex.render('\\begin{aligned}&' + lines.join('\\\\&') + '\\end{aligned}',
                       el, {...options, macros: {}});
          return el;
        } catch { /* If a command spans two steps, render the unmodified input. */ }
      }
    }
    katex.render(source, el, options);
  } catch {
    // Preserve the exact expression. Never substitute a guessed equation or
    // insert a parser error as HTML.
    el.classList.add('answer-invalid');
    el.replaceChildren(node('small', '这处公式无法排版，原文如下'), node('code', source));
  }
  return el;
}

// Protect TeX (including newlines, * and _) before parsing prose. The marker
// characters are private to this call and cannot be supplied by the model.
function protect(source, tokens, limit = Infinity, plain = false) {
  const open = /\\\$|\$\$?|\\\(|\\\[|\\begin\{(aligned|align\*?|gathered|gather\*?|equation\*?|cases|[pbvVB]?matrix)\}|\x60([^\x60\n]+)\x60/g;
  const end = { '$': '$', '$$': '$$', '\\(': '\\)', '\\[': '\\]' };
  const marker = el => '\uE000' + (tokens.push(el) - 1) + '\uE001';
  let result = '', start = 0, match;
  while ((match = open.exec(source))) {
    if (match.index >= limit) break;
    const [delimiter, environment, code] = match;
    result += source.slice(start, match.index);
    start = open.lastIndex;
    if (delimiter === '\\$') {
      result += '$';
      continue;
    }
    if (code !== undefined) {
      result += plain ? delimiter : marker(node('code', code));
      continue;
    }
    const display = delimiter !== '$' && delimiter !== '\\(';
    const close = environment ? '\\end{' + environment + '}' : end[delimiter];
    const line = source.indexOf('\n', start);
    let i = start;
    while (i < source.length) {
      if ((!display && i === line) || source.startsWith(close, i)) break;
      i += source[i] === '\\' ? 2 : 1;
    }
    const complete = source.startsWith(close, i);
    // A single unmatched $ is often a currency symbol.
    if (!complete && delimiter === '$') {
      result += '$';
      continue;
    }
    if (!complete && line !== -1) i = line;
    const stop = complete ? i + close.length : i;
    const tex = environment ? source.slice(match.index, stop) : source.slice(start, i);
    result += marker(formula(tex.trim(), display, complete));
    start = open.lastIndex = stop;
  }
  // End a preview between tokens, never in the middle of a formula or
  // a UTF-16 surrogate pair.
  let endAt = Math.max(start, limit);
  if (endAt < source.length && /[\uDC00-\uDFFF]/.test(source[endAt])) endAt++;
  return result + source.slice(start, endAt) + (endAt < source.length ? '…' : '');
}

function append(target, part, tokens) {
  const segments = part.split(/\uE000(\d+)\uE001/);
  for (let i = 0; i < segments.length; i++) {
    if (i % 2) target.append(tokens[Number(segments[i])]);
    else if (segments[i]) target.append(segments[i]);
  }
}

// Preserve option numbers, blank lines and underscores literally in stems.
export function renderQuestion(container, source, limit = Infinity) {
  const root = node('div'), tokens = [];
  root.className = 'solve-answer question';
  const text = source.replace(/\r\n?/g, '\n').replace(/[\uE000\uE001]/g, '');
  for (const line of protect(text, tokens, limit, true).split('\n')) {
    const block = node('p');
    append(block, line, tokens);
    root.append(block);
  }
  container.replaceChildren(root);
  return !root.querySelector('.answer-invalid');
}

function inline(el, text, tokens) {
  let pos = 0;
  for (const m of text.matchAll(/(\*\*|__)(.+?)\1/g)) {
    append(el, text.slice(pos, m.index), tokens);
    const strong = node('strong');
    append(strong, m[2], tokens);
    el.append(strong);
    pos = m.index + m[0].length;
  }
  append(el, text.slice(pos), tokens);
}

export function renderAnswer(container, markdownString) {
  const root = node('div'), tokens = [];
  root.className = 'solve-answer';
  const text = String(markdownString).replace(/\r\n?/g, '\n')
    .replace(/[\uE000\uE001]/g, '')
    .replace(/^\s*\x60{3}(?:latex|math|tex)\s*\n([\s\S]*?)^\s*\x60{3}[ \t]*$/gim,
      (_, body) => /^\s*(?:\$|\\\[|\\\()/.test(body) ? body : '\n$$\n' + body + '$$\n')
    .replace(/^[ \t]*\x60{3}(?:md|markdown|text)?[ \t]*$/gim, '');
  let list;
  for (const raw of protect(text, tokens).split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^(?:([-*+])|(\d{1,3})[.)、])\s+(.+)$/.exec(line);
    if (bullet) {
      const tag = bullet[1] ? 'ul' : 'ol';
      if (list?.localName !== tag) {
        list = node(tag);
        if (bullet[2]) list.start = Number(bullet[2]);
        root.append(list);
      }
      const item = node('li');
      inline(item, bullet[3], tokens);
      list.append(item);
      continue;
    }
    list = null;
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) {
      root.append(node('hr'));
      continue;
    }
    const heading = /^(#{1,6})[ \t]*([^#\s].*)$/.exec(line);
    const block = node(heading ? (heading[1].length <= 2 ? 'h3' : 'h4') : 'p');
    inline(block, heading ? heading[2] : line, tokens);
    root.append(block);
  }
  container.replaceChildren(root);
}
