const page = document.querySelector('#page');
const status = document.querySelector('#status');
const rescan = document.querySelector('#rescan');
const results = document.querySelector('#results');
const copyAll = document.querySelector('#copy-all');
const filter = document.querySelector('#filter');
const filterLabel = document.querySelector('#filter-label');
const scope = document.querySelector('#scope');
const selectionMode = document.querySelector('#selection-mode');
const pageMode = document.querySelector('#page-mode');
let reports = { selection: [], page: [] };
let mode = 'page';
let frameCount = 0;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function primaryFamily(stack) {
  const first = stack.match(/^\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|([^,]+))/);
  return (first?.[1] ?? first?.[2] ?? first?.[3] ?? stack).trim();
}

function cssText(style) {
  return Object.entries(style.css)
    .filter(([, value]) => value)
    .map(([property, value]) => `${property}: ${value};`)
    .join('\n');
}

async function copy(button, text) {
  const label = button.textContent;
  button.disabled = true;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Copy failed';
  }
  setTimeout(() => {
    button.textContent = label;
    button.disabled = false;
  }, 1200);
}

function visibleGroups() {
  const query = filter.value.trim().toLowerCase();
  return reports[mode].filter(group => group.styles.some(style => style.css['font-family'].toLowerCase().includes(query)));
}

function styleRow(style) {
  const row = element('div', 'style');
  const top = element('div', 'style-top');
  const details = element('div');
  const css = style.css;
  const specimen = element('p', 'specimen', style.sample || 'Aa Bb Cc 123');
  for (const property of ['font-family', 'font-weight', 'font-style', 'font-stretch', 'font-variation-settings', 'font-feature-settings', 'text-transform']) {
    specimen.style.setProperty(property, css[property]);
  }
  const metadata = element('p', 'metadata', [
    css['font-size'], css['font-weight'], css['font-style'],
    `line height ${css['line-height']}`, `tracking ${css['letter-spacing']}`, css.color
  ].join(' · '));
  details.append(specimen, metadata, element('p', 'stack', css['font-family']));
  const button = element('button', '', 'Copy');
  button.type = 'button';
  button.setAttribute('aria-label', `Copy CSS for ${primaryFamily(css['font-family'])}, ${css['font-size']}, weight ${css['font-weight']}`);
  button.addEventListener('click', () => copy(button, cssText(style)));
  top.append(details, button);
  row.append(top);
  return row;
}

function render() {
  const groups = reports[mode];
  const shown = visibleGroups();
  results.replaceChildren();
  for (const group of shown) {
    const card = element('article', 'card');
    const heading = element('div', 'card-heading');
    heading.append(element('h2', '', group.family), element('span', 'count', `${group.uses} uses`));
    card.append(heading, ...group.styles.map(styleRow));
    results.append(card);
  }
  const variations = shown.reduce((total, group) => total + group.styles.length, 0);
  status.textContent = !groups.length ? (mode === 'selection' ? 'Highlight text on the website, then reopen Type Audit.' : 'No visible CSS text found.')
    : !shown.length ? 'No matching typefaces.'
    : `${shown.length} ${shown.length === 1 ? 'family' : 'families'} · ${variations} ${variations === 1 ? 'style' : 'styles'}${mode === 'page' && frameCount > 1 ? ` · ${frameCount} frames` : ''}`;
  copyAll.hidden = !shown.length;
  filterLabel.hidden = !groups.length;
}

function setMode(nextMode) {
  mode = nextMode;
  selectionMode.setAttribute('aria-pressed', String(mode === 'selection'));
  pageMode.setAttribute('aria-pressed', String(mode === 'page'));
  render();
}

function groupStyles(frames, scopeName) {
  const merged = new Map();
  for (const { result } of frames) {
    for (const style of result?.[scopeName] ?? []) {
      const key = JSON.stringify(style.css);
      const existing = merged.get(key);
      if (existing) existing.uses += style.uses;
      else merged.set(key, { ...style });
    }
  }
  const byFamily = new Map();
  for (const style of [...merged.values()].sort((a, b) => b.uses - a.uses)) {
    const family = primaryFamily(style.css['font-family']);
    const key = family.toLowerCase();
    if (!byFamily.has(key)) byFamily.set(key, { family, styles: [], uses: 0 });
    const group = byFamily.get(key);
    group.styles.push(style);
    group.uses += style.uses;
  }
  return [...byFamily.values()].sort((a, b) => b.uses - a.uses || a.family.localeCompare(b.family));
}

async function scan() {
  rescan.disabled = true;
  scope.hidden = true;
  copyAll.hidden = true;
  filterLabel.hidden = true;
  results.replaceChildren();
  status.textContent = 'Scanning page typography…';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error('No active tab');
    page.textContent = tab.title || 'Current tab';
    page.title = page.textContent;
    const target = { tabId: tab.id, allFrames: true };
    const frames = await chrome.scripting.executeScript({ target, files: ['scan.js'] });
    frameCount = frames.length;
    reports = { selection: groupStyles(frames, 'selection'), page: groupStyles(frames, 'page') };
    scope.hidden = false;
    setMode(reports.selection.length ? 'selection' : 'page');
  } catch {
    status.textContent = 'Chrome could not scan this tab. Try opening a regular website.';
  } finally {
    rescan.disabled = false;
  }
}

filter.addEventListener('input', render);
rescan.addEventListener('click', scan);
selectionMode.addEventListener('click', () => setMode('selection'));
pageMode.addEventListener('click', () => setMode('page'));
copyAll.addEventListener('click', () => {
  const blocks = visibleGroups().flatMap(group => group.styles.map((style, index) => {
    const declarations = cssText(style).split('\n').map(line => `  ${line}`).join('\n');
    const groupIndex = reports[mode].indexOf(group) + 1;
    return `.type-family-${groupIndex}-style-${index + 1} {\n${declarations}\n}`;
  }));
  copy(copyAll, blocks.join('\n\n'));
});
scan();
