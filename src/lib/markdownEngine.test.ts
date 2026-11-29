import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCustomSyntaxRules,
  calculateDocumentStats,
  extractMdxImportsExports,
  parseDocumentBlocks,
  parseFrontmatter,
  slugifyHeading,
} from './markdownEngine';

test('parseFrontmatter extracts metadata and strips YAML block', () => {
  const md = `---
title: Panduan Uji
author: Budi
date: 2026-11-29
tags: [Markdown, MDX]
---

# Halo Dunia`;

  const result = parseFrontmatter(md);
  assert.ok(result.frontmatter);
  assert.equal(result.frontmatter.title, 'Panduan Uji');
  assert.equal(result.frontmatter.author, 'Budi');
  assert.deepEqual(result.frontmatter.tags, ['Markdown', 'MDX']);
  assert.equal(result.body.trim(), '# Halo Dunia');
});

test('extractMdxImportsExports separates top-level imports while preserving code fences', () => {
  const input = `import { Tabs } from './tabs'
export const meta = { draft: false }

# Judul

\`\`\`ts
import fs from 'node:fs'
\`\`\``;

  const { mdxStatements, cleanedBody } = extractMdxImportsExports(input);
  assert.equal(mdxStatements.length, 2);
  assert.ok(cleanedBody.includes("import fs from 'node:fs'"));
  assert.ok(!cleanedBody.includes("import { Tabs }"));
});

test('parseDocumentBlocks parses container callouts, GitHub alerts, MDX Tabs, Accordion, Steps, and Mermaid', () => {
  const doc = `# Ringkasan

:::tip[Judul Tip]
Isi tip **penting**.
:::

> [!WARNING]
> Hati-hati saat menghapus file.

<Tabs>
  <TabItem label="Satu">Konten satu</TabItem>
  <TabItem label="Dua">Konten dua</TabItem>
</Tabs>

<Accordion title="Tanya Jawab">
Jawaban singkat.
</Accordion>

<Steps>
  <Step title="Langkah 1">Mulai</Step>
  <Step title="Langkah 2">Selesai</Step>
</Steps>

\`\`\`mermaid
graph LR
  A --> B
\`\`\`

<UnknownWidget mode="compact">
Isi komponen kustom.
</UnknownWidget>`;

  const parsed = parseDocumentBlocks(doc);
  const blockTypes = parsed.blocks.map((b) => b.type);

  assert.deepEqual(blockTypes, [
    'markdown',
    'callout',
    'callout',
    'tabs',
    'accordion',
    'steps',
    'mermaid',
    'customMdx',
  ]);

  const tipBlock = parsed.blocks[1];
  assert.equal(tipBlock.type, 'callout');
  if (tipBlock.type === 'callout') {
    assert.equal(tipBlock.calloutType, 'tip');
    assert.equal(tipBlock.title, 'Judul Tip');
  }

  const tabsBlock = parsed.blocks[3];
  assert.equal(tabsBlock.type, 'tabs');
  if (tabsBlock.type === 'tabs') {
    assert.equal(tabsBlock.items.length, 2);
    assert.equal(tabsBlock.items[0].label, 'Satu');
    assert.equal(tabsBlock.items[1].content, 'Konten dua');
  }

  const customBlock = parsed.blocks[7];
  assert.equal(customBlock.type, 'customMdx');
  if (customBlock.type === 'customMdx') {
    assert.equal(customBlock.tagName, 'UnknownWidget');
    assert.equal(customBlock.props.mode, 'compact');
  }
});

test('applyCustomSyntaxRules transforms prose but never mutates code blocks or inline code', () => {
  const rules = [
    {
      id: '1',
      name: 'Wiki',
      pattern: '\\[\\[([^\\]]+)\\]\\]',
      replacement: '**$1**',
      enabled: true,
      example: '[[Halo]]',
    },
  ];

  const input = 'Lihat [[Catatan]] dan kode `[[tetap]]`.\n\n```md\n[[jangan_ubah]]\n```';
  const output = applyCustomSyntaxRules(input, rules);
  assert.ok(output.includes('Lihat **Catatan**'));
  assert.ok(output.includes('`[[tetap]]`'));
  assert.ok(output.includes('[[jangan_ubah]]'));
});

test('headings extraction creates deterministic unique slugs and skips fenced code headings', () => {
  const md = `# Bagian

## Sub Bagian

\`\`\`md
# Bukan Heading
\`\`\`

## Sub Bagian`;

  const parsed = parseDocumentBlocks(md);
  assert.equal(parsed.headings.length, 3);
  assert.equal(parsed.headings[0].id, 'bagian');
  assert.equal(parsed.headings[1].id, 'sub-bagian');
  assert.equal(parsed.headings[2].id, 'sub-bagian-1');
  assert.equal(slugifyHeading('Halo Dunia 2026!'), 'halo-dunia-2026');
});

test('calculateDocumentStats returns accurate words, characters, lines, and reading time', () => {
  const stats = calculateDocumentStats('# Halo\n\nIni adalah empat kata.');
  assert.equal(stats.words, 5);
  assert.equal(stats.lines, 3);
  assert.equal(stats.readingMinutes, 1);

  const emptyStats = calculateDocumentStats('');
  assert.equal(emptyStats.words, 0);
  assert.equal(emptyStats.readingMinutes, 0);
});
