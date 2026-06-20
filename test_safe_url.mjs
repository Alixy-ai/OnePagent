// Extracted mirror of the safeUrl helper in onepagent.html so the XSS
// behavior can be verified without loading a browser/DOM.
const SAFE_URL_SCHEMES = new Set(['http','https','mailto','tel','ftp','ftps','sftp','news','nntp','irc','ircs','xmpp','webcal','blob']);
function safeUrl(u) {
  if (u == null) return '';
  const s = String(u).trim();
  if (!s) return '';
  if (/^[/#?]/.test(s)) return s;
  if (/^[A-Za-z0-9._-]+:/m.test(s) === false) return s;
  try {
    const url = new URL(s, 'http://example.invalid/');
    const proto = url.protocol.replace(/:$/, '').toLowerCase();
    if (!SAFE_URL_SCHEMES.has(proto)) return '';
    return url.toString();
  } catch (_) { return ''; }
}

const cases = [
  ['javascript:alert(1)', ''],
  ['JavaScript:alert(1)', ''],
  ['\njavascript:alert(1)', ''],
  ['data:text/html,<script>alert(1)</script>', ''],
  ['vbscript:msgbox("x")', ''],
  ['file:///etc/passwd', ''],
  ['http://example.com/', 'http://example.com/'],
  ['https://example.com/x', 'https://example.com/x'],
  ['mailto:me@x.com', 'mailto:me@x.com'],
  ['tel:+12', 'tel:+12'],
  ['/relative/path', '/relative/path'],
  ['#fragment', '#fragment'],
  ['?q=1', '?q=1'],
  ['//example.com/x', '//example.com/x'],
  ['ftp://x/y', 'ftp://x/y'],
  ['', ''],
  [null, ''],
];

let failed = 0;
for (const [in_, want] of cases) {
  const got = safeUrl(in_);
  const ok = got === want;
  console.log(ok ? 'PASS' : 'FAIL', JSON.stringify(in_), '=>', JSON.stringify(got), ok ? '' : '(want ' + JSON.stringify(want) + ')');
  if (!ok) failed++;
}
if (failed) { console.error('FAILED tests:', failed); process.exit(1); }
console.log('All tests passed.');
