import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const panel = readFileSync(new URL('../panel/index.html', import.meta.url), 'utf8')
const css = panel.slice(panel.indexOf('<style>'), panel.indexOf('</style>'))

// Orca themes a panel through --orca-* variables and a light/dark class on <html>, both updated
// in place when the theme changes. A look that sets its own surface colors ignores the theme.
test('the Spotify look takes its surfaces and text from Orca\'s theme', () => {
  const block = css.match(/html\.web \{([^}]*)\}/)[1]
  assert.match(block, /--bg: var\(--orca-background,/)
  assert.match(block, /--fg: var\(--orca-foreground,/)
  assert.match(block, /--muted: var\(--orca-muted-foreground,/)
})

test('the Spotify look paints nothing in a fixed light or dark neutral', () => {
  const start = css.indexOf('Web API mode: the Spotify look')
  const end = css.indexOf('Apple Music: the Music app\'s look')
  const look = css.slice(start, end).replace(/html\.web \{[^}]*\}/, '')
  // Black on the green accent and white on the purple Liked Songs tile read in both themes.
  const fixed = [...look.matchAll(/^.*#[0-9a-f]{6}\b.*$/gim)]
    .map((m) => m[0].trim())
    .filter((line) => !/background: var\(--accent\); color: #000000|^color: #000000;$|\.thumb\.liked|--accent-text: #/.test(line))
  assert.deepEqual(fixed, [])
})

test('the green used for text darkens in the light theme', () => {
  assert.match(css, /html\.web\.light \{[^}]*--accent-text: #[0-9a-f]{6}/)
})
