import { marked, Renderer } from 'marked';
import DOMPurify from 'dompurify';
import katex from 'katex';
import hljs from 'highlight.js';
import { slugifyHeading } from './markdownEngine';

export interface RenderMarkdownOptions {
  enableMath: boolean;
  enableHighlightAndScripts: boolean;
  slugCounts?: Map<string, number>;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('vbscript:') || trimmed.startsWith('data:text/html')) {
    return false;
  }
  return true;
}

function preprocessInlineExtensions(
  markdown: string,
  options: RenderMarkdownOptions
): { processed: string; placeholders: Map<string, string> } {
  const placeholders = new Map<string, string>();
  let placeholderIndex = 0;

  const addPlaceholder = (html: string): string => {
    const token = `MDXPLACEHOLDER${placeholderIndex++}END`;
    placeholders.set(token, html);
    return token;
  };

  // Protect inline code spans first so math & ==highlight== inside backticks stay untouched
  const codeSegments = markdown.split(/(`[^`\n]+`)/g);

  const transformed = codeSegments
    .map((segment, idx) => {
      if (idx % 2 === 1) return segment;

      let text = segment;

      if (options.enableMath) {
        // Block display math: $$ ... $$
        text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_match, expr: string) => {
          try {
            const rendered = katex.renderToString(expr.trim(), {
              displayMode: true,
              throwOnError: false,
              strict: false,
            });
            return addPlaceholder(`<div class="mdx-math-block">${rendered}</div>`);
          } catch {
            return addPlaceholder(`<pre><code>${escapeHtml(expr.trim())}</code></pre>`);
          }
        });

        // Inline math: $ ... $ (avoid currency like $10 and empty $$)
        text = text.replace(/(?<!\\)\$(?!\s)([^$\n]+?)(?<!\s)\$/g, (_match, expr: string) => {
          try {
            const rendered = katex.renderToString(expr.trim(), {
              displayMode: false,
              throwOnError: false,
              strict: false,
            });
            return addPlaceholder(`<span class="mdx-math-inline">${rendered}</span>`);
          } catch {
            return addPlaceholder(`<code>${escapeHtml(expr.trim())}</code>`);
          }
        });
      }

      if (options.enableHighlightAndScripts) {
        // ==highlight==
        text = text.replace(/==([^=\n]+)==/g, (_m, inner: string) => `<mark>${inner}</mark>`);
        // ^superscript^
        text = text.replace(/\^([^\s^\n]+)\^/g, (_m, inner: string) => `<sup>${inner}</sup>`);
        // ~subscript~ (ignore ~~strikethrough~~)
        text = text.replace(/(?<!~)~([^\s~\n]+)~(?!~)/g, (_m, inner: string) => `<sub>${inner}</sub>`);
        // Inline MDX <Kbd>...</Kbd> or <Badge>...</Badge>
        text = text.replace(/<Kbd>([\s\S]*?)<\/Kbd>/g, (_m, inner: string) => `<kbd>${inner}</kbd>`);
        text = text.replace(/<Mark>([\s\S]*?)<\/Mark>/g, (_m, inner: string) => `<mark>${inner}</mark>`);
      }

      return text;
    })
    .join('');

  return { processed: transformed, placeholders };
}

export function renderMarkdownToSafeHtml(
  markdown: string,
  options: RenderMarkdownOptions
): string {
  const slugCounts = options.slugCounts ?? new Map<string, number>();
  const { processed, placeholders } = preprocessInlineExtensions(markdown, options);

  const renderer = new Renderer();

  renderer.heading = function ({ tokens, depth }) {
    const renderedText = this.parser.parseInline(tokens);
    const plain = renderedText.replace(/<[^>]+>/g, '');
    const baseSlug = slugifyHeading(plain);
    const count = slugCounts.get(baseSlug) ?? 0;
    slugCounts.set(baseSlug, count + 1);
    const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;
    return `<h${depth} id="${id}">${renderedText}</h${depth}>\n`;
  };

  renderer.table = function (token) {
    const headerCells = token.header
      .map((cell, idx) => {
        const align = token.align[idx] ? ` style="text-align:${token.align[idx]}"` : '';
        return `<th${align}>${this.parser.parseInline(cell.tokens)}</th>`;
      })
      .join('');
    const bodyRows = token.rows
      .map((row) => {
        const cells = row
          .map((cell, idx) => {
            const align = token.align[idx] ? ` style="text-align:${token.align[idx]}"` : '';
            return `<td${align}>${this.parser.parseInline(cell.tokens)}</td>`;
          })
          .join('');
        return `<tr>${cells}</tr>`;
      })
      .join('');
    return `<div class="mdx-table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>\n`;
  };

  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    if (!href || !isSafeUrl(href)) {
      return text;
    }
    const isExternal = /^https?:\/\//i.test(href);
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    const externalAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(href)}"${titleAttr}${externalAttrs}>${text}</a>`;
  };

  renderer.image = function ({ href, title, text }) {
    if (!href || !isSafeUrl(href)) {
      return `<span class="text-xs text-slate-500">[Gambar: ${escapeHtml(text || 'tidak tersedia')}]</span>`;
    }
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text || '')}"${titleAttr} loading="lazy" referrerpolicy="no-referrer" />`;
  };

  const rawHtml = marked.parse(processed, {
    gfm: true,
    breaks: false,
    renderer,
  }) as string;

  // Sanitize markdown-generated HTML before restoring trusted KaTeX outputs
  const sanitized = DOMPurify.sanitize(rawHtml, {
    ADD_TAGS: ['kbd', 'mark', 'sup', 'sub', 'input', 'details', 'summary'],
    ADD_ATTR: ['target', 'rel', 'referrerpolicy', 'loading', 'type', 'checked', 'disabled', 'id', 'class', 'style'],
  });

  // Restore KaTeX placeholders safely (KaTeX already escapes user math expressions cleanly)
  let finalHtml = sanitized;
  for (const [token, html] of placeholders.entries()) {
    finalHtml = finalHtml.replaceAll(token, html);
  }

  return finalHtml;
}

export function highlightCode(code: string, language: string): string {
  try {
    if (language && hljs.getLanguage(language)) {
      return hljs.highlight(code, { language, ignoreIllegals: true }).value;
    }
    return hljs.highlightAuto(code).value;
  } catch {
    return escapeHtml(code);
  }
}

export function buildStandaloneHtml(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — MarkdownX.my.id</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; background: #ffffff; margin: 0; padding: 2rem 1.25rem; line-height: 1.75; }
    main { max-width: 760px; margin: 0 auto; }
    h1, h2, h3, h4 { letter-spacing: -0.02em; line-height: 1.3; }
    h1 { border-bottom: 1px solid #e2e8f0; padding-bottom: 0.4rem; }
    h2 { border-bottom: 1px solid #f1f5f9; padding-bottom: 0.3rem; margin-top: 2rem; }
    pre { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.75rem; padding: 1rem; overflow-x: auto; font-size: 0.9rem; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.88em; }
    :not(pre) > code { background: #f1f5f9; padding: 0.15em 0.4em; border-radius: 0.35rem; }
    table { width: 100%; border-collapse: collapse; margin: 1.25rem 0; }
    th, td { border: 1px solid #e2e8f0; padding: 0.6rem 0.8rem; text-align: left; }
    th { background: #f8fafc; }
    blockquote { margin: 1.25rem 0; padding: 0.9rem 1.1rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background: #f8fafc; }
    mark { background: #fef08a; padding: 0.1em 0.3em; border-radius: 0.25rem; }
    kbd { border: 1px solid #cbd5e1; border-bottom-width: 2px; border-radius: 0.3rem; padding: 0.1em 0.4em; font-size: 0.82em; }
    img { max-width: 100%; height: auto; border-radius: 0.75rem; }
  </style>
</head>
<body>
  <main>${bodyHtml}</main>
</body>
</html>`;
}
