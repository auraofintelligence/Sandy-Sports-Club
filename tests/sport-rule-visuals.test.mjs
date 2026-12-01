import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {PUBLIC_FILES} from '../worker/public-assets.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const guides = PUBLIC_FILES.filter(path => /^sport-[\w-]+\.html$/.test(path));
const read = path => readFileSync(join(root, path), 'utf8');

test('all 21 sport guides illustrate three steps within the rules explainer', () => {
  assert.equal(guides.length, 21);
  for (const page of guides) {
    const html = read(page);
    const rules = html.match(/<section id="how-its-played"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(rules, page + ': rules section missing');
    const steps = rules.match(/<!-- sport-rule-visuals:start -->([\s\S]*?)<!-- sport-rule-visuals:end -->/g) || [];
    assert.equal(steps.length, 1, page + ': needs one illustrated sequence');
    assert.equal((steps[0].match(/<figure class="rules-step">/g) || []).length, 3, page);
    assert.ok(rules.indexOf(steps[0]) < rules.indexOf('<details class="rules-official">'), page + ': illustrations should be visible before the official-rules disclosure');
    assert.match(steps[0], /AI concept scenes/);
    assert.match(steps[0], /starter game/);
    for (const frame of steps[0].matchAll(/<figure class="rules-step">([\s\S]*?)<\/figure>/g)) {
      assert.match(frame[1], /alt="AI concept scene: [^"]{40,}"/);
      assert.match(frame[1], /loading="lazy"/);
      assert.match(frame[1], /<figcaption>[\s\S]*<strong>[^<]+<\/strong><p>[^<]+<\/p><\/figcaption>/);
    }
  }
});

test('all 63 illustrated steps have distinct public images for their own sport', () => {
  const seen = new Set();
  for (const page of guides) {
    const slug = page.slice(6, -5);
    for (let number = 1; number <= 3; number++) {
      const image = `assets/rules-${slug}-${number}.webp`;
      assert.ok(read(page).includes(`src="/${image}"`), page + ': ' + image);
      assert.ok(PUBLIC_FILES.includes(image), image + ': missing public allowlist entry');
      assert.ok(existsSync(join(root, image)), image + ': missing file');
      assert.ok(!seen.has(image), image + ': reused');
      seen.add(image);
    }
  }
  assert.equal(seen.size, 63);
});
