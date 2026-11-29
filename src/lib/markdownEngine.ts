import type {
  CalloutType,
  CustomSyntaxRule,
  DocumentBlock,
  DocumentStats,
  FrontmatterData,
  HeadingItem,
  ParsedDocument,
} from '../types/app';

export interface ParseOptions {
  enableMdxComponents: boolean;
  enableCallouts: boolean;
  enableMermaid: boolean;
  customRules: CustomSyntaxRule[];
}

export const DEFAULT_PARSE_OPTIONS: ParseOptions = {
  enableMdxComponents: true,
  enableCallouts: true,
  enableMermaid: true,
  customRules: [],
};

const CALLOUT_TAG_MAP: Record<string, CalloutType> = {
  callout: 'note',
  note: 'note',
  info: 'info',
  tip: 'tip',
  warning: 'warning',
  caution: 'caution',
  danger: 'danger',
  important: 'important',
};

const VALID_CALLOUT_TYPES = new Set<CalloutType>([
  'note',
  'info',
  'tip',
  'warning',
  'danger',
  'important',
  'caution',
]);

export function slugifyHeading(text: string): string {
  const clean = text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~==^]/g, '')
    .replace(/<[^>]+>/g, '')
    .trim()
    .toLowerCase();

  const slug = clean
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return slug || 'section';
}

export function parseFrontmatter(source: string): {
  frontmatter: FrontmatterData | null;
  body: string;
} {
  const normalized = source.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!match) {
    return { frontmatter: null, body: normalized };
  }

  const yamlBlock = match[1];
  const body = normalized.slice(match[0].length);
  const raw: Record<string, string | string[]> = {};
  const lines = yamlBlock.split('\n');

  let currentArrayKey: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (currentArrayKey && trimmed.startsWith('- ')) {
      const val = stripQuotes(trimmed.slice(2).trim());
      const existing = raw[currentArrayKey];
      if (Array.isArray(existing)) {
        existing.push(val);
      }
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!kvMatch) {
      currentArrayKey = null;
      continue;
    }

    const key = kvMatch[1].trim().toLowerCase();
    const valuePart = kvMatch[2].trim();

    if (!valuePart) {
      raw[key] = [];
      currentArrayKey = key;
    } else if (valuePart.startsWith('[') && valuePart.endsWith(']')) {
      const inner = valuePart.slice(1, -1).trim();
      raw[key] = inner
        ? inner.split(',').map((item) => stripQuotes(item.trim())).filter(Boolean)
        : [];
      currentArrayKey = null;
    } else {
      raw[key] = stripQuotes(valuePart);
      currentArrayKey = null;
    }
  }

  const getString = (k: string): string | undefined => {
    const v = raw[k];
    return typeof v === 'string' && v.length > 0 ? v : undefined;
  };

  const getTags = (): string[] | undefined => {
    const v = raw.tags ?? raw.categories;
    if (Array.isArray(v) && v.length > 0) return v;
    if (typeof v === 'string' && v.length > 0) {
      return v.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return undefined;
  };

  const frontmatter: FrontmatterData = {
    title: getString('title'),
    description: getString('description') ?? getString('summary'),
    author: getString('author'),
    date: getString('date'),
    tags: getTags(),
    raw,
  };

  if (Object.keys(raw).length === 0) {
    return { frontmatter: null, body: normalized };
  }

  return { frontmatter, body };
}

function stripQuotes(str: string): string {
  if (
    (str.startsWith('"') && str.endsWith('"')) ||
    (str.startsWith("'") && str.endsWith("'"))
  ) {
    return str.slice(1, -1);
  }
  return str;
}

export function extractMdxImportsExports(body: string): {
  mdxStatements: string[];
  cleanedBody: string;
} {
  const lines = body.split('\n');
  const mdxStatements: string[] = [];
  const outputLines: string[] = [];

  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fenceMatch = line.match(/^(\s*)(`{3,}|~{3,})/);

    if (fenceMatch) {
      const marker = fenceMatch[2];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && line.trim().length === marker.length) {
        inFence = false;
      }
      outputLines.push(line);
      continue;
    }

    if (!inFence) {
      const trimmed = line.trim();
      if (
        /^import\s+(?:[\s\S]+?\s+from\s+)?['"][^'"]+['"];?\s*$/.test(trimmed) ||
        /^export\s+(?:const|let|var|default)\s+/.test(trimmed)
      ) {
        mdxStatements.push(trimmed);
        continue;
      }
    }

    outputLines.push(line);
  }

  return {
    mdxStatements,
    cleanedBody: outputLines.join('\n').replace(/^\n+/, ''),
  };
}

export function applyCustomSyntaxRules(
  content: string,
  rules: CustomSyntaxRule[]
): string {
  const activeRules = rules.filter((r) => r.enabled && r.pattern.trim().length > 0);
  if (activeRules.length === 0) return content;

  // Split by fenced code blocks and inline code so rules never corrupt code snippets
  const segments = content.split(/(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`)/g);

  return segments
    .map((segment, idx) => {
      // Odd indices are matched code segments
      if (idx % 2 === 1) return segment;

      let result = segment;
      for (const rule of activeRules) {
        try {
          const regex = new RegExp(rule.pattern, 'g');
          result = result.replace(regex, rule.replacement);
        } catch {
          // Ignore malformed user regex gracefully
        }
      }
      return result;
    })
    .join('');
}

export function parseJsxAttributes(attrString: string): Record<string, string> {
  const props: Record<string, string> = {};
  if (!attrString.trim()) return props;

  const regex = /([A-Za-z_][A-Za-z0-9_-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\}))?/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(attrString)) !== null) {
    const key = match[1];
    const value = match[2] ?? match[3] ?? match[4] ?? 'true';
    props[key] = value.trim();
  }
  return props;
}

function dedent(text: string): string {
  const lines = text.replace(/^\n+|\n+$/g, '').split('\n');
  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  if (nonEmpty.length === 0) return '';
  const minIndent = Math.min(
    ...nonEmpty.map((l) => {
      const m = l.match(/^(\s*)/);
      return m ? m[1].length : 0;
    })
  );
  if (minIndent === 0) return lines.join('\n');
  return lines.map((l) => l.slice(minIndent)).join('\n');
}

function parseCodeFenceMeta(infoString: string): { language: string; filename?: string } {
  const trimmed = infoString.trim();
  if (!trimmed) return { language: '' };
  const parts = trimmed.split(/\s+/);
  const language = parts[0].toLowerCase();
  const rest = trimmed.slice(parts[0].length).trim();

  const titleMatch = rest.match(/(?:title|file|filename)=["']([^"']+)["']/);
  return {
    language,
    filename: titleMatch ? titleMatch[1] : undefined,
  };
}

function normalizeCalloutType(raw: string | undefined): CalloutType {
  const lowered = (raw ?? 'note').toLowerCase() as CalloutType;
  return VALID_CALLOUT_TYPES.has(lowered) ? lowered : 'note';
}

function findClosingTagLine(lines: string[], startIndex: number, tagName: string): number {
  const openRegex = new RegExp(`<${tagName}\\b[^>]*?(?<!/)>`, 'g');
  const closeRegex = new RegExp(`</${tagName}\\s*>`, 'g');
  let depth = 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    const opens = line.match(openRegex)?.length ?? 0;
    const closes = line.match(closeRegex)?.length ?? 0;
    depth += opens - closes;
    if (depth <= 0 && closes > 0) {
      return i;
    }
  }
  return -1;
}

function parseTabsBlock(innerContent: string): Array<{ label: string; content: string }> {
  const items: Array<{ label: string; content: string }> = [];
  const tabItemRegex = /<(?:TabItem|Tab)\b([^>]*)>([\s\S]*?)<\/(?:TabItem|Tab)>/g;
  let match: RegExpExecArray | null;
  while ((match = tabItemRegex.exec(innerContent)) !== null) {
    const props = parseJsxAttributes(match[1]);
    const label = props.label ?? props.title ?? props.value ?? `Tab ${items.length + 1}`;
    items.push({
      label,
      content: dedent(match[2]),
    });
  }
  return items;
}

function parseStepsBlock(innerContent: string): Array<{ title: string; content: string }> {
  const items: Array<{ title: string; content: string }> = [];
  const stepRegex = /<Step\b([^>]*)>([\s\S]*?)<\/Step>/g;
  let match: RegExpExecArray | null;
  while ((match = stepRegex.exec(innerContent)) !== null) {
    const props = parseJsxAttributes(match[1]);
    const title = props.title ?? `Langkah ${items.length + 1}`;
    items.push({
      title,
      content: dedent(match[2]),
    });
  }
  return items;
}

function parseCardGroupBlock(innerContent: string): Array<{ title: string; href?: string; content: string }> {
  const items: Array<{ title: string; href?: string; content: string }> = [];
  const cardRegex = /<Card\b([^>]*)>([\s\S]*?)<\/Card>/g;
  let match: RegExpExecArray | null;
  while ((match = cardRegex.exec(innerContent)) !== null) {
    const props = parseJsxAttributes(match[1]);
    items.push({
      title: props.title ?? 'Card',
      href: props.href,
      content: dedent(match[2]),
    });
  }
  return items;
}

export function extractHeadingsFromMarkdown(
  body: string,
  slugCounts: Map<string, number>
): HeadingItem[] {
  const headings: HeadingItem[] = [];
  const lines = body.split('\n');
  let inFence = false;

  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (match) {
      const level = match[1].length;
      const rawText = match[2].trim();
      const plainText = rawText
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_~==]/g, '')
        .replace(/<[^>]+>/g, '')
        .trim();

      const baseSlug = slugifyHeading(rawText);
      const count = slugCounts.get(baseSlug) ?? 0;
      slugCounts.set(baseSlug, count + 1);
      const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;

      headings.push({
        id,
        text: plainText || rawText,
        level,
      });
    }
  }
  return headings;
}

export function parseDocumentBlocks(
  source: string,
  options: ParseOptions = DEFAULT_PARSE_OPTIONS
): ParsedDocument {
  const { frontmatter, body } = parseFrontmatter(source);
  const { mdxStatements, cleanedBody } = extractMdxImportsExports(body);
  const processedBody = applyCustomSyntaxRules(cleanedBody, options.customRules);

  const lines = processedBody.split('\n');
  const blocks: DocumentBlock[] = [];
  let mdBuffer: string[] = [];

  const flushMarkdown = () => {
    const joined = mdBuffer.join('\n');
    if (joined.trim().length > 0) {
      blocks.push({ type: 'markdown', content: joined });
    }
    mdBuffer = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // 1. Fenced Code Blocks (``` or ~~~)
    const fenceStart = line.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
    if (fenceStart) {
      flushMarkdown();
      const marker = fenceStart[2];
      const fenceChar = marker[0];
      const fenceLen = marker.length;
      const { language, filename } = parseCodeFenceMeta(fenceStart[3]);
      const codeLines: string[] = [];
      i++;
      while (i < lines.length) {
        const closeLine = lines[i];
        const closeMatch = closeLine.match(/^\s*(`{3,}|~{3,})\s*$/);
        if (closeMatch && closeMatch[1][0] === fenceChar && closeMatch[1].length >= fenceLen) {
          i++;
          break;
        }
        codeLines.push(closeLine);
        i++;
      }
      const code = codeLines.join('\n');
      if (language === 'mermaid' && options.enableMermaid) {
        blocks.push({ type: 'mermaid', code });
      } else {
        blocks.push({ type: 'code', language, filename, code });
      }
      continue;
    }

    // 2. Container Callouts (:::tip[Title] ... :::)
    if (options.enableCallouts) {
      const containerStart = line.match(/^:::\s*([a-zA-Z]+)(?:\[(.*?)\]|\s+(.*))?\s*$/);
      if (containerStart) {
        const typeKey = containerStart[1].toLowerCase();
        if (typeKey in CALLOUT_TAG_MAP) {
          flushMarkdown();
          const title = (containerStart[2] ?? containerStart[3] ?? '').trim() || undefined;
          const innerLines: string[] = [];
          i++;
          while (i < lines.length) {
            if (/^:::\s*$/.test(lines[i])) {
              i++;
              break;
            }
            innerLines.push(lines[i]);
            i++;
          }
          blocks.push({
            type: 'callout',
            calloutType: CALLOUT_TAG_MAP[typeKey],
            title,
            content: innerLines.join('\n').trim(),
          });
          continue;
        }
      }

      // 3. GitHub Alert Blockquotes (> [!NOTE] ...)
      const ghAlertStart = line.match(/^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i);
      if (ghAlertStart) {
        flushMarkdown();
        const alertType = normalizeCalloutType(ghAlertStart[1]);
        const inlineTitle = ghAlertStart[2].trim() || undefined;
        const innerLines: string[] = [];
        i++;
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          innerLines.push(lines[i].replace(/^>\s?/, ''));
          i++;
        }
        blocks.push({
          type: 'callout',
          calloutType: alertType,
          title: inlineTitle,
          content: innerLines.join('\n').trim(),
        });
        continue;
      }
    }

    // 4. Block-level MDX Components (<ComponentName ...>...</ComponentName> or self-closing)
    if (options.enableMdxComponents) {
      const mdxOpenMatch = line.match(/^\s*<([A-Z][A-Za-z0-9]*)(\b[^>]*?)(\/)?>\s*(.*)$/);
      if (mdxOpenMatch) {
        const tagName = mdxOpenMatch[1];
        const attrRaw = mdxOpenMatch[2] ?? '';
        const isSelfClosing = Boolean(mdxOpenMatch[3]);
        const trailing = mdxOpenMatch[4] ?? '';
        const props = parseJsxAttributes(attrRaw);

        // Self-closing MDX tag like <Banner title="Hello" />
        if (isSelfClosing) {
          flushMarkdown();
          const lowerTag = tagName.toLowerCase();
          if (lowerTag in CALLOUT_TAG_MAP) {
            blocks.push({
              type: 'callout',
              calloutType: props.type ? normalizeCalloutType(props.type) : CALLOUT_TAG_MAP[lowerTag],
              title: props.title,
              content: props.description ?? props.text ?? '',
            });
          } else {
            blocks.push({
              type: 'customMdx',
              tagName,
              props,
              content: '',
            });
          }
          i++;
          continue;
        }

        // Single-line opening & closing tag: <Callout type="tip">Hi</Callout>
        const singleLineClose = trailing.match(new RegExp(`^([\\s\\S]*?)</${tagName}\\s*>\\s*$`));
        let innerContent = '';
        let endIdx = -1;

        if (singleLineClose) {
          innerContent = singleLineClose[1].trim();
          endIdx = i;
        } else {
          const closeIdx = findClosingTagLine(lines, i, tagName);
          if (closeIdx !== -1) {
            const innerSlice = lines.slice(i + 1, closeIdx);
            const closingLineBeforeTag = lines[closeIdx].replace(
              new RegExp(`</${tagName}\\s*>.*$`),
              ''
            );
            const parts = [trailing, ...innerSlice, closingLineBeforeTag].filter(
              (p) => p !== undefined
            );
            innerContent = dedent(parts.join('\n'));
            endIdx = closeIdx;
          }
        }

        if (endIdx !== -1) {
          flushMarkdown();
          const lowerTag = tagName.toLowerCase();

          if (lowerTag in CALLOUT_TAG_MAP) {
            blocks.push({
              type: 'callout',
              calloutType: props.type ? normalizeCalloutType(props.type) : CALLOUT_TAG_MAP[lowerTag],
              title: props.title,
              content: innerContent,
            });
          } else if (tagName === 'Tabs') {
            const tabItems = parseTabsBlock(innerContent);
            if (tabItems.length > 0) {
              blocks.push({ type: 'tabs', items: tabItems });
            } else {
              blocks.push({ type: 'customMdx', tagName, props, content: innerContent });
            }
          } else if (tagName === 'Accordion' || tagName === 'Details') {
            blocks.push({
              type: 'accordion',
              title: props.title ?? props.summary ?? 'Detail',
              defaultOpen: props.defaultOpen === 'true' || props.open === 'true',
              content: innerContent,
            });
          } else if (tagName === 'Steps') {
            const stepItems = parseStepsBlock(innerContent);
            if (stepItems.length > 0) {
              blocks.push({ type: 'steps', items: stepItems });
            } else {
              blocks.push({ type: 'customMdx', tagName, props, content: innerContent });
            }
          } else if (tagName === 'CardGroup') {
            const cards = parseCardGroupBlock(innerContent);
            if (cards.length > 0) {
              const cols = Number.parseInt(props.cols ?? '2', 10);
              blocks.push({
                type: 'cardGroup',
                cols: Number.isFinite(cols) ? Math.min(Math.max(cols, 1), 3) : 2,
                items: cards,
              });
            } else {
              blocks.push({ type: 'customMdx', tagName, props, content: innerContent });
            }
          } else if (tagName === 'Card') {
            blocks.push({
              type: 'cardGroup',
              cols: 1,
              items: [{ title: props.title ?? 'Card', href: props.href, content: innerContent }],
            });
          } else {
            blocks.push({
              type: 'customMdx',
              tagName,
              props,
              content: innerContent,
            });
          }

          i = endIdx + 1;
          continue;
        }
      }
    }

    mdBuffer.push(line);
    i++;
  }

  flushMarkdown();

  // Extract headings deterministically across all markdown blocks
  const slugCounts = new Map<string, number>();
  const headings: HeadingItem[] = [];
  for (const block of blocks) {
    if (block.type === 'markdown') {
      headings.push(...extractHeadingsFromMarkdown(block.content, slugCounts));
    }
  }

  return {
    frontmatter,
    mdxStatements,
    blocks,
    headings,
  };
}

export function calculateDocumentStats(source: string): DocumentStats {
  const { body } = parseFrontmatter(source);
  const { cleanedBody } = extractMdxImportsExports(body);

  const lines = source.length === 0 ? 0 : source.replace(/\r\n/g, '\n').split('\n').length;
  const characters = source.length;

  const plainText = cleanedBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~[\]()!|-]/g, ' ')
    .trim();

  const words = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));

  return {
    words,
    characters,
    lines,
    readingMinutes,
  };
}
