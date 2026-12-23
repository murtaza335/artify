// Verifies WCAG contrast for every text/background pair the themes rely on, validates the
// palettes and the manifest, and exits non-zero on any failure so it can gate a release.
// Use `--root <dir>` to check a copy of the repository.

const fs = require('fs');
const path = require('path');
const { palettes } = require('./palettes');
const { build } = require('./build-themes');

const ROOT = process.argv.includes('--root') ? path.resolve(process.argv[process.argv.indexOf('--root') + 1]) : path.join(__dirname, '..');
const MIN_TEXT = 4.5;
const MIN_STRICT = 7;
const MIN_UI = 3;
const HEX = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function rgba(hex) {
  const n = parseInt(hex.slice(1, 7), 16);
  const a = hex.length === 9 ? parseInt(hex.slice(7, 9), 16) / 255 : 1;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
}

// Composite a (possibly translucent) colour over an opaque surface.
function over(top, bottom) {
  const [r, g, b, a] = rgba(top);
  const [br, bg, bb] = rgba(bottom);
  const mix = (f, k) => Math.round(f * a + k * (1 - a)).toString(16).padStart(2, '0');
  return '#' + mix(r, br) + mix(g, bg) + mix(b, bb);
}

function luminance(hex) {
  const [r, g, b] = rgba(hex).slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function pairs(p) {
  const out = [];
  const add = (label, fg, bg, min = MIN_TEXT) => out.push({ label, fg, bg, min });

  // Editor text on the editor background
  add('editor code', p.code, p.bg, p.strict ? MIN_STRICT : MIN_TEXT);
  add('line numbers', p.lineNumber, p.bg);
  add('active line number', p.lineNumberActive, p.bg);
  for (const [k, v] of Object.entries(p.t)) add('token ' + k, v, p.bg);
  for (const [i, v] of p.brackets.entries()) add('bracket color ' + (i + 1), v, p.bg);
  for (const [k, v] of Object.entries(p.diag)) add('diagnostic ' + k, v, p.bg);

  // Chrome text on its own background
  add('foreground on title bar', p.fg, p.titleBg);
  add('muted on title bar', p.fgMuted, p.titleBg);
  add('active icon on activity bar', p.activityFg, p.activityBg);
  add('inactive icon on activity bar', p.activityMuted, p.activityBg);
  add('sidebar text', p.sidebarFg, p.sidebar);
  add('sidebar muted text', p.sidebarMuted, p.sidebar);
  add('selected row text', p.activeRowFg, p.activeRow);
  add('sidebar text on hover row', p.sidebarFg, p.hoverRow);
  add('inactive tab text', p.tabInactiveFg, p.tabBarBg);
  add('foreground on active tab', p.fg, p.bg);
  add('breadcrumb text', p.fgMuted, p.bg);
  add('panel title (inactive)', p.fgMuted, p.panel);
  add('panel text', p.fg, p.panel);
  add('widget text', p.fg, p.widget);
  add('input placeholder', p.fgMuted, p.widget);
  add('link on editor', p.link, p.bg);
  const btn = p.button ?? { bg: p.accent, fg: p.onAccent, hover: p.accentHover };
  add('button text', btn.fg, btn.bg);
  add('button text on hover', btn.fg, btn.hover);

  // Optional palette keys, checked only when a palette defines them
  if (p.pickRow) add('picked row in widgets', p.pickRow.fg, p.pickRow.bg);
  if (p.badge) add('badge text', p.badge.fg, p.badge.bg);
  if (p.inactiveRow) add('sidebar text on inactive selection', p.sidebarFg, p.inactiveRow);
  if (p.sidebarHeader) add('sidebar section header', p.sidebarFg, p.sidebarHeader);
  if (p.secondaryButtonFg) add('secondary button text', p.secondaryButtonFg, p.secondaryButton);

  // Status bar items
  add('status bar text', p.status.fg, p.status.bg);
  for (const k of ['remote', 'prominent', 'warning', 'error', 'debugging']) add('status ' + k, p[k].fg, p[k].bg);

  // Terminal
  for (const [k, v] of Object.entries(p.ansi)) {
    if (!p.ansiExempt.includes(k)) add('terminal ansi ' + k, v, p.panel);
  }
  return out;
}


// Required palette fields, taken from the Ink & Linen palette that defines the full set.
const COLOR_FIELDS = ['bg', 'titleBg', 'activityBg', 'tabBarBg', 'sidebar', 'panel', 'widget', 'line', 'sidebarLine', 'widgetLine',
  'fg', 'fgMuted', 'sidebarFg', 'sidebarMuted', 'tabInactiveFg', 'activityFg', 'activityMuted', 'code', 'lineNumber',
  'lineNumberActive', 'accent', 'accentHover', 'onAccent', 'link', 'activeRow', 'activeRowFg', 'inactiveRow', 'hoverRow',
  'selection', 'selectionSoft', 'lineHighlight', 'find', 'findSoft', 'secondaryButton', 'scrollbar', 'focus', 'marker',
  'guide', 'guideActive', 'strongFg', 'terminalFg', 'statusHover'];
// The two original palettes rely on generator defaults for these fields.
const STRICT_ONLY = ['focus', 'marker', 'guide', 'guideActive', 'strongFg', 'terminalFg', 'statusHover'];
const TOKENS = ['comment', 'keyword', 'string', 'number', 'constant', 'func', 'type', 'variable', 'param', 'property', 'punct',
  'operator', 'regex', 'escape', 'tag', 'attr', 'heading', 'decorator', 'namespace', 'invalid', 'inserted', 'deleted'];
const ANSI = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white', 'brightBlack', 'brightRed', 'brightGreen',
  'brightYellow', 'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite'];

function validate(p) {
  const errors = [];
  const need = (label, v) => {
    if (typeof v !== 'string' || !HEX.test(v)) errors.push(`${p.name}: ${label} is missing or not a hex colour (${v})`);
  };
  for (const k of ['name', 'file', 'type', 'base']) if (!p[k]) errors.push(`${p.name}: missing ${k}`);
  for (const k of COLOR_FIELDS) if (p.strict || !STRICT_ONLY.includes(k)) need(k, p[k]);
  for (const k of TOKENS) need('t.' + k, p.t?.[k]);
  for (const k of ANSI) need('ansi.' + k, p.ansi?.[k]);
  for (const k of ['error', 'warning', 'info', 'hint']) need('diag.' + k, p.diag?.[k]);
  for (const k of ['modified', 'untracked', 'deleted', 'conflict', 'ignored']) need('git.' + k, p.git?.[k]);
  for (const k of ['status', 'remote', 'prominent', 'warning', 'error', 'debugging']) {
    need(k + '.bg', p[k]?.bg);
    need(k + '.fg', p[k]?.fg);
  }
  if (!Array.isArray(p.brackets) || p.brackets.length !== 6) errors.push(`${p.name}: needs six bracket colours`);
  else p.brackets.forEach((v, i) => need('brackets[' + i + ']', v));
  need('diff.inserted', p.diff?.inserted);
  need('diff.removed', p.diff?.removed);
  if (p.contrastBorder) { need('contrastBorder', p.contrastBorder); need('contrastActiveBorder', p.contrastActiveBorder); }
  return errors;
}

// Checks that depend on the generated theme: effective backgrounds after fallbacks, overrides and transparency.
function resolved(p, theme) {
  const c = theme.colors;
  const out = [];
  const add = (label, fg, bg, min) => out.push({ label, fg, bg, min });
  const edBg = c['editor.background'];
  const code = c['editor.foreground'];

  // Default text, then selection, current line and search states, composited over the editor surface
  add('default editor text', code, edBg, MIN_STRICT);
  const line = over(c['editor.lineHighlightBackground'], edBg);
  const sel = over(c['editor.selectionBackground'], edBg);
  const selOnLine = over(c['editor.selectionBackground'], line);
  const inactiveSel = over(c['editor.inactiveSelectionBackground'], edBg);
  const find = over(c['editor.findMatchBackground'], edBg);
  const findAll = over(c['editor.findMatchHighlightBackground'], edBg);
  const ins = over(c['diffEditor.insertedTextBackground'], over(c['diffEditor.insertedLineBackground'] ?? '#00000000', edBg));
  const del = over(c['diffEditor.removedTextBackground'], over(c['diffEditor.removedLineBackground'] ?? '#00000000', edBg));
  const states = { 'selection': sel, 'selection on current line': selOnLine, 'inactive selection': inactiveSel,
    'current line': line, 'current find match': find, 'other find matches': findAll, 'inserted text': ins, 'removed text': del };
  for (const [name, bg] of Object.entries(states)) {
    add('code text on ' + name, code, bg, MIN_TEXT);
    for (const k of ['keyword', 'string', 'func', 'number', 'comment']) add(`${k} token on ${name}`, p.t[k], bg, MIN_TEXT);
  }
  add('terminal text on terminal selection', c['terminal.foreground'], over(c['terminal.selectionBackground'], c['terminal.background']), MIN_TEXT);
  add('terminal text', c['terminal.foreground'], c['terminal.background'], MIN_TEXT);
  add('terminal bright black', p.ansi.brightBlack, c['terminal.background'], MIN_TEXT);
  add('terminal black on terminal (informational, exempt)', p.ansi.black, c['terminal.background'], 1);

  // UI states
  const hoverRow = c['list.hoverBackground'];
  add('tree selection (active)', c['list.activeSelectionForeground'], c['list.activeSelectionBackground'], MIN_TEXT);
  add('tree selection (inactive)', c['sideBar.foreground'], c['list.inactiveSelectionBackground'], MIN_TEXT);
  add('tree hover', c['sideBar.foreground'], hoverRow, MIN_TEXT);
  add('menu text', c['menu.foreground'], c['menu.background'], MIN_TEXT);
  add('menu selection', c['menu.selectionForeground'], c['menu.selectionBackground'], MIN_TEXT);
  add('suggestion selection', c['editorSuggestWidget.selectedForeground'], c['editorSuggestWidget.selectedBackground'], MIN_TEXT);
  add('input text', c['input.foreground'], c['input.background'], MIN_TEXT);
  add('input placeholder', c['input.placeholderForeground'], c['input.background'], MIN_TEXT);
  add('button', c['button.foreground'], c['button.background'], MIN_TEXT);
  add('button hover', c['button.foreground'], c['button.hoverBackground'], MIN_TEXT);
  add('secondary button', c['button.secondaryForeground'], c['button.secondaryBackground'], MIN_TEXT);
  add('active tab', c['tab.activeForeground'], c['tab.activeBackground'], MIN_TEXT);
  add('inactive tab', c['tab.inactiveForeground'], c['tab.inactiveBackground'], MIN_TEXT);
  add('status bar text', c['statusBar.foreground'], over(c['statusBar.background'], edBg), MIN_TEXT);
  add('status bar text on hover', c['statusBar.foreground'], over(c['statusBarItem.hoverBackground'], c['statusBar.background']), MIN_TEXT);
  add('line numbers', c['editorLineNumber.foreground'], edBg, MIN_TEXT);

  // High-contrast theme: stricter syntax and comments, plus non-text indicators
  if (p.highContrast) {
    for (const [k, v] of Object.entries(p.t)) add('syntax ' + k + ' (strict)', v, edBg, MIN_STRICT);
    for (const k of ['contrastBorder', 'focusBorder', 'contrastActiveBorder']) {
      for (const [sName, sBg] of [['editor', edBg], ['sidebar', c['sideBar.background']], ['panel', c['panel.background']], ['widget', c['editorWidget.background']]]) {
        add(`${k} against ${sName}`, c[k], sBg, MIN_UI);
      }
    }
    add('focus ring on filled button', c.focusBorder, c['button.background'], MIN_UI);
    add('focus ring on secondary button', c.focusBorder, c['button.secondaryBackground'], MIN_UI);
    add('cursor on editor', c['editorCursor.foreground'], edBg, MIN_UI);
    add('cursor on selection', c['editorCursor.foreground'], sel, MIN_UI);
    add('cursor on current line', c['editorCursor.foreground'], line, MIN_UI);
    for (const k of ['editorGroup.border', 'sideBar.border', 'panel.border', 'tab.border', 'input.border', 'editorWidget.border', 'menu.border']) {
      add(k, c[k], edBg, MIN_UI);
    }
    add('matched bracket outline', c['editorBracketMatch.border'], edBg, MIN_UI);
    add('find match outline', c['editor.findMatchBorder'], edBg, MIN_UI);
    add('other find match outline', c['editor.findMatchHighlightBorder'], edBg, MIN_UI);
    add('list focus outline', c['list.focusOutline'], c['sideBar.background'], MIN_UI);
    add('active tab edge', c['tab.activeBorder'], c['tab.activeBackground'], MIN_UI);
  }
  return out;
}

function checkManifest() {
  const errors = [];
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const themes = pkg.contributes?.themes ?? [];
  const labels = new Set();
  const paths = new Set();
  for (const t of themes) {
    if (labels.has(t.label)) errors.push('duplicate theme label ' + t.label);
    if (paths.has(t.path)) errors.push('duplicate theme path ' + t.path);
    labels.add(t.label);
    paths.add(t.path);
    const file = path.join(ROOT, t.path);
    if (!fs.existsSync(file)) { errors.push(`${t.label}: ${t.path} does not exist`); continue; }
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (json.name !== t.label) errors.push(`${t.label}: generated name is "${json.name}"`);
    if (json.semanticHighlighting !== true) errors.push(`${t.label}: semantic highlighting is not enabled`);
    const pal = palettes.find((x) => x.name === t.label);
    if (!pal) errors.push(`${t.label}: no palette generates this contributed theme`);
    else if (t.path !== './themes/' + pal.file) errors.push(`${t.label}: path ${t.path} does not match palette file ${pal.file}`);
    else if (t.uiTheme !== pal.base) errors.push(`${t.label}: uiTheme is ${t.uiTheme}, palette says ${pal.base}`);
  }
  for (const p of palettes) if (!labels.has(p.name)) errors.push(`${p.name}: palette is not contributed in package.json`);
  const dir = path.join(ROOT, 'themes');
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    if (f.endsWith('.json') && !palettes.some((p) => p.file === f)) errors.push(`themes/${f} was not produced by a palette`);
  }
  return errors;
}

let failures = 0;
const fail = (msg) => { failures++; console.log(' FAIL ' + msg); };

for (const e of checkManifest()) fail(e);

for (const p of palettes) {
  console.log('\n' + p.name);
  const errors = validate(p);
  if (errors.length) { errors.forEach(fail); continue; }
  const theme = build(p);
  const all = pairs(p).map((x) => ({ ...x, scope: 'palette' }));
  if (p.strict) {
    all.push(...resolved(p, theme).map((x) => ({ ...x, scope: 'resolved' })));
  }
  for (const { label, fg, bg, min, scope } of all) {
    if (min <= 1) continue;
    const r = ratio(fg, bg);
    const ok = r >= min;
    if (!ok) { failures++; }
    if (!ok || process.argv.includes('--verbose')) {
      console.log(`${ok ? '  ok  ' : ' FAIL '} ${r.toFixed(2).padStart(5)} (needs ${min})  ${label}  [${scope}]  (${fg} on ${bg})`);
    }
  }
  if (p.strict) {
    const r = ratio(p.code, p.bg);
    console.log(`  default text ${r.toFixed(2)}:1`);
  }
}
console.log(failures ? `\n${failures} problem(s) found` : '\nAll palettes valid, all pairs meet their targets, manifest matches generated themes');
process.exit(failures ? 1 : 0);
