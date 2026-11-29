import { useMemo, useState, type RefObject } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Flame,
  Info,
  Lightbulb,
  Sparkles,
  Upload,
} from 'lucide-react';
import type {
  AppSettings,
  CalloutType,
  DocumentBlock,
  DocumentStats,
  ParsedDocument,
} from '../types/app';
import type { Translations } from '../lib/i18n';
import { highlightCode, renderMarkdownToSafeHtml } from '../lib/markdownRenderer';
import { MermaidBlock } from './MermaidBlock';

interface MarkdownPreviewProps {
  parsed: ParsedDocument;
  stats: DocumentStats;
  settings: AppSettings;
  isDark: boolean;
  isEmpty: boolean;
  isMobile: boolean;
  findOpen: boolean;
  readProgress: number;
  t: Translations;
  scrollRef: RefObject<HTMLDivElement | null>;
  onScroll?: () => void;
  onUploadClick: () => void;
  onLoadSample: () => void;
}

const CALLOUT_STYLES: Record<
  CalloutType,
  {
    container: string;
    header: string;
    labelId: string;
    labelEn: string;
    icon: typeof Info;
  }
> = {
  note: {
    container: 'bg-[#F0EEE8] dark:bg-[#201F1C] border-[#E0DDD4] dark:border-[#302E2A]',
    header: 'text-[#2D2B27] dark:text-[#E6E3DC]',
    labelId: 'Catatan',
    labelEn: 'Note',
    icon: Info,
  },
  info: {
    container: 'bg-[#EFF1F0] dark:bg-[#1E2120] border-[#DCE1DF] dark:border-[#2E3331]',
    header: 'text-[#31423F] dark:text-[#C4D3D0]',
    labelId: 'Info',
    labelEn: 'Info',
    icon: Info,
  },
  tip: {
    container: 'bg-[#EFF2EC] dark:bg-[#1E221D] border-[#DCE2D7] dark:border-[#2E342C]',
    header: 'text-[#354B34] dark:text-[#BED3BC]',
    labelId: 'Tips',
    labelEn: 'Tip',
    icon: Lightbulb,
  },
  important: {
    container: 'bg-[#F1EFEA] dark:bg-[#22201D] border-[#E0DCD2] dark:border-[#34312C]',
    header: 'text-[#3F3A31] dark:text-[#DBD5C9]',
    labelId: 'Penting',
    labelEn: 'Important',
    icon: Sparkles,
  },
  warning: {
    container: 'bg-[#F5F1E6] dark:bg-[#252119] border-[#E6DEC9] dark:border-[#3A3326]',
    header: 'text-[#665229] dark:text-[#DFC99B]',
    labelId: 'Peringatan',
    labelEn: 'Warning',
    icon: AlertTriangle,
  },
  caution: {
    container: 'bg-[#F5EFE9] dark:bg-[#26201B] border-[#E6D9CE] dark:border-[#3B3028]',
    header: 'text-[#6E4731] dark:text-[#E2BEA8]',
    labelId: 'Perhatian',
    labelEn: 'Caution',
    icon: AlertTriangle,
  },
  danger: {
    container: 'bg-[#F6EEEC] dark:bg-[#271E1D] border-[#E8D5D1] dark:border-[#3E2C2A]',
    header: 'text-[#7A3832] dark:text-[#E5ACA6]',
    labelId: 'Bahaya',
    labelEn: 'Danger',
    icon: Flame,
  },
};

function CodeBlockView({
  code,
  language,
  filename,
  t,
}: {
  code: string;
  language: string;
  filename?: string;
  t: Translations;
}) {
  const [copied, setCopied] = useState(false);
  const highlighted = useMemo(() => highlightCode(code, language), [code, language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard denial
    }
  };

  return (
    <div className="my-5 rounded-xl border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#201F1C] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-[#E4E1D8] dark:border-[#2E2D29] text-xs text-[#69655D] dark:text-[#9B968D]">
        <span className="font-mono truncate">
          {filename ? `${filename}${language ? ` · ${language}` : ''}` : language || 'teks'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[#5C5850] dark:text-[#B5B0A6] hover:bg-[#E4E1D8] dark:hover:bg-[#2D2C27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={t.copy}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? t.copied : t.copy}</span>
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[0.875rem] leading-relaxed m-0 bg-[#FBFBF9] dark:bg-[#1C1B18]">
        <code className="hljs font-mono" dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
    </div>
  );
}

function InteractiveTabsBlock({
  items,
  renderInlineMd,
}: {
  items: Array<{ label: string; content: string }>;
  renderInlineMd: (md: string) => string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < items.length ? activeIndex : 0;

  return (
    <div className="my-5 rounded-xl border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#FBFBF9] dark:bg-[#1E1D1A] overflow-hidden">
      <div
        role="tablist"
        className="flex items-center gap-1 px-2 pt-2 border-b border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#22211E] overflow-x-auto"
      >
        {items.map((item, idx) => {
          const isActive = idx === safeIndex;
          return (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(idx)}
              className={`px-3.5 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'border-[#242320] dark:border-[#E6E3DC] text-[#1E1D1B] dark:text-[#F4F2EC] bg-[#FBFBF9] dark:bg-[#1E1D1A]'
                  : 'border-transparent text-[#69655D] dark:text-[#9B968D] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        className="p-4 sm:p-5 text-[0.95em]"
        dangerouslySetInnerHTML={{ __html: renderInlineMd(items[safeIndex]?.content ?? '') }}
      />
    </div>
  );
}

function InteractiveAccordionBlock({
  title,
  defaultOpen,
  content,
  renderInlineMd,
}: {
  title: string;
  defaultOpen?: boolean;
  content: string;
  renderInlineMd: (md: string) => string;
}) {
  const [open, setOpen] = useState(Boolean(defaultOpen));

  return (
    <div className="my-5 rounded-xl border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#FBFBF9] dark:bg-[#1E1D1A] overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left font-medium text-[#1E1D1B] dark:text-[#ECEAE4] hover:bg-[#F0EEE8] dark:hover:bg-[#252420] transition-colors cursor-pointer min-h-[44px]"
      >
        <span>{title}</span>
        {open ? (
          <ChevronDown className="w-4 h-4 text-[#767168] shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-[#767168] shrink-0" />
        )}
      </button>
      {open && (
        <div
          className="px-4 pb-4 pt-2 border-t border-[#EAE7DF] dark:border-[#2B2A26] text-[0.95em]"
          dangerouslySetInnerHTML={{ __html: renderInlineMd(content) }}
        />
      )}
    </div>
  );
}

export function MarkdownPreview({
  parsed,
  stats,
  settings,
  isDark,
  isEmpty,
  isMobile,
  findOpen,
  readProgress,
  t,
  scrollRef,
  onScroll,
  onUploadClick,
  onLoadSample,
}: MarkdownPreviewProps) {
  const [showMdxMeta, setShowMdxMeta] = useState(false);

  const renderedBlocks = useMemo(() => {
    const slugCounts = new Map<string, number>();
    const mdOptions = {
      enableMath: settings.extensions.math,
      enableHighlightAndScripts: settings.extensions.highlightAndScripts,
      slugCounts,
    };

    return parsed.blocks.map((block) => {
      if (block.type === 'markdown') {
        return {
          block,
          html: renderMarkdownToSafeHtml(block.content, mdOptions),
        };
      }
      return { block, html: '' };
    });
  }, [parsed.blocks, settings.extensions.math, settings.extensions.highlightAndScripts]);

  const renderNestedMarkdown = (md: string) =>
    renderMarkdownToSafeHtml(md, {
      enableMath: settings.extensions.math,
      enableHighlightAndScripts: settings.extensions.highlightAndScripts,
    });

  const showAnyStat =
    settings.showStats.reading || settings.showStats.words || settings.showStats.characters;

  const statParts: string[] = [];
  if (settings.showStats.reading) {
    statParts.push(`${stats.readingMinutes} ${t.minRead}`);
  }
  if (settings.showStats.words) {
    statParts.push(
      `${stats.words.toLocaleString(settings.locale === 'id' ? 'id-ID' : 'en-US')} ${t.words}`
    );
  }
  if (settings.showStats.characters) {
    statParts.push(
      `${stats.characters.toLocaleString(settings.locale === 'id' ? 'id-ID' : 'en-US')} ${t.characters}`
    );
  }

  const fontClass = settings.fontStyle === 'serif' ? 'mdx-font-serif' : '';
  const sizeClass =
    settings.textSize === 'sm'
      ? 'mdx-size-sm'
      : settings.textSize === 'lg'
        ? 'mdx-size-lg'
        : 'mdx-size-base';
  const leadingClass =
    settings.lineSpacing === 'compact'
      ? 'mdx-leading-compact'
      : settings.lineSpacing === 'relaxed'
        ? 'mdx-leading-relaxed'
        : 'mdx-leading-comfortable';
  const widthClass =
    settings.readingWidth === 'narrow'
      ? 'max-w-[600px]'
      : settings.readingWidth === 'wide'
        ? 'max-w-[900px]'
        : 'max-w-[720px]';

  const mobileTopPad = isMobile ? (findOpen ? 'pt-28' : 'pt-16') : 'pt-8 sm:pt-10';

  if (isEmpty) {
    return (
      <div
        ref={scrollRef}
        className="flex-1 h-full overflow-y-auto mdx-scroll flex items-center justify-center p-6 sm:p-10 bg-[#F7F6F2] dark:bg-[#181715]"
      >
        <div className="max-w-sm text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#201F1C] flex items-center justify-center text-[#767168] dark:text-[#918C82]">
            <FileText className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-[#1E1D1B] dark:text-[#ECEAE4] mb-1.5">
            {t.emptyPreviewTitle}
          </h2>
          <p className="text-sm text-[#69655D] dark:text-[#9B968D] leading-relaxed mb-5">
            {t.emptyPreviewDesc}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onUploadClick}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#242320] hover:bg-[#35332F] dark:bg-[#E6E3DC] dark:hover:bg-[#D5D1C7] text-[#F7F6F2] dark:text-[#181715] text-sm font-medium transition-colors cursor-pointer min-h-[44px]"
            >
              <Upload className="w-4 h-4" />
              <span>{t.uploadFile}</span>
            </button>
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DCD8CD] dark:border-[#34332E] bg-[#FBFBF9] dark:bg-[#22211E] hover:bg-[#EFECE4] dark:hover:bg-[#2B2A26] text-[#1E1D1B] dark:text-[#E6E3DC] text-sm font-medium transition-colors cursor-pointer min-h-[44px]"
            >
              <span>{t.loadSample}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 h-full min-w-0 flex flex-col bg-[#F7F6F2] dark:bg-[#181715]">
      {/* Subtle 2px neutral reading progress bar (zero gradient) */}
      <div
        aria-hidden="true"
        className="fixed md:absolute top-0 left-0 right-0 h-[2px] z-20 bg-transparent pointer-events-none no-print"
      >
        <div
          className="h-full bg-[#1E1D1B]/35 dark:bg-[#E6E3DC]/35 transition-[width] duration-100"
          style={{ width: `${Math.min(100, Math.max(0, readProgress))}%` }}
        />
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex-1 h-full overflow-y-auto mdx-scroll bg-[#F7F6F2] dark:bg-[#181715] mdx-print-area"
      >
        <article
          className={`${widthClass} mx-auto px-5 sm:px-8 lg:px-10 ${mobileTopPad} pb-20 md:pb-16`}
        >
          {/* Quiet unboxed document stats */}
          {showAnyStat && statParts.length > 0 && (
            <div
              data-testid="document-stats"
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#767168] dark:text-[#918C82] tabular-nums mb-5 no-print"
            >
              {statParts.map((part, idx) => (
                <span key={part} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{part}</span>
                </span>
              ))}
            </div>
          )}

          {/* Frontmatter Editorial Header */}
          {parsed.frontmatter &&
            (parsed.frontmatter.title ||
              parsed.frontmatter.description ||
              parsed.frontmatter.author ||
              parsed.frontmatter.date) && (
              <header className="mb-8 pb-6 border-b border-[#E4E1D8] dark:border-[#2E2D29]">
                {parsed.frontmatter.title && (
                  <h1 className="text-[1.75rem] sm:text-[2rem] font-bold tracking-tight text-[#1E1D1B] dark:text-[#F0EDE6] leading-[1.22] mb-3 text-balance">
                    {parsed.frontmatter.title}
                  </h1>
                )}
                {parsed.frontmatter.description && (
                  <p className="text-[1.02rem] text-[#5C5850] dark:text-[#ABA69C] leading-relaxed mb-3.5">
                    {parsed.frontmatter.description}
                  </p>
                )}
                {(parsed.frontmatter.author ||
                  parsed.frontmatter.date ||
                  parsed.frontmatter.tags) && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#767168] dark:text-[#918C82]">
                    {(parsed.frontmatter.author || parsed.frontmatter.date) && (
                      <span className="inline-flex items-center gap-2">
                        {parsed.frontmatter.author && <span>{parsed.frontmatter.author}</span>}
                        {parsed.frontmatter.author && parsed.frontmatter.date && (
                          <span aria-hidden="true">·</span>
                        )}
                        {parsed.frontmatter.date && (
                          <span className="tabular-nums">{parsed.frontmatter.date}</span>
                        )}
                      </span>
                    )}
                    {parsed.frontmatter.tags && (
                      <span className="text-[#8B867D] dark:text-[#7D786F]">
                        {parsed.frontmatter.tags.join(' / ')}
                      </span>
                    )}
                  </div>
                )}
              </header>
            )}

          {/* Collapsible MDX import/export notice */}
          {parsed.mdxStatements.length > 0 && (
            <div className="mb-6 rounded-lg border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#201F1C] px-3.5 py-2.5 text-xs text-[#5C5850] dark:text-[#A6A197] no-print">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 min-w-0 truncate">
                  <Code2 className="w-3.5 h-3.5 shrink-0 text-[#767168]" />
                  <span className="truncate">
                    {parsed.mdxStatements.length} {t.mdxImportsHidden}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowMdxMeta((prev) => !prev)}
                  className="text-[#1E1D1B] dark:text-[#ECEAE4] underline underline-offset-2 font-medium shrink-0 cursor-pointer"
                >
                  {showMdxMeta ? t.mdxImportsHide : t.mdxImportsShow}
                </button>
              </div>
              {showMdxMeta && (
                <pre className="mt-2.5 pt-2.5 border-t border-[#E4E1D8] dark:border-[#2E2D29] font-mono text-[11px] overflow-x-auto text-[#3D3B37] dark:text-[#C5C0B6]">
                  {parsed.mdxStatements.join('\n')}
                </pre>
              )}
            </div>
          )}

          {/* Document Body Blocks */}
          <div className={`mdx-prose ${fontClass} ${sizeClass} ${leadingClass}`}>
            {renderedBlocks.map(({ block, html }, idx) => (
              <BlockRenderer
                key={`${block.type}-${idx}`}
                block={block}
                preRenderedHtml={html}
                renderNestedMarkdown={renderNestedMarkdown}
                isDark={isDark}
                locale={settings.locale}
                t={t}
              />
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}

function BlockRenderer({
  block,
  preRenderedHtml,
  renderNestedMarkdown,
  isDark,
  locale,
  t,
}: {
  block: DocumentBlock;
  preRenderedHtml: string;
  renderNestedMarkdown: (md: string) => string;
  isDark: boolean;
  locale: 'id' | 'en';
  t: Translations;
}) {
  switch (block.type) {
    case 'markdown':
      return <div dangerouslySetInnerHTML={{ __html: preRenderedHtml }} />;

    case 'code':
      return (
        <CodeBlockView
          code={block.code}
          language={block.language}
          filename={block.filename}
          t={t}
        />
      );

    case 'mermaid':
      return <MermaidBlock code={block.code} isDark={isDark} t={t} />;

    case 'callout': {
      const style = CALLOUT_STYLES[block.calloutType] ?? CALLOUT_STYLES.note;
      const Icon = style.icon;
      const headingText = block.title || (locale === 'id' ? style.labelId : style.labelEn);
      return (
        <aside className={`my-5 rounded-xl border p-4 sm:p-5 ${style.container}`}>
          <div className={`flex items-center gap-2 font-semibold text-sm mb-2 ${style.header}`}>
            <Icon className="w-4 h-4 shrink-0" />
            <span>{headingText}</span>
          </div>
          {block.content && (
            <div
              className="text-[0.94em] leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderNestedMarkdown(block.content) }}
            />
          )}
        </aside>
      );
    }

    case 'tabs':
      return <InteractiveTabsBlock items={block.items} renderInlineMd={renderNestedMarkdown} />;

    case 'accordion':
      return (
        <InteractiveAccordionBlock
          title={block.title}
          defaultOpen={block.defaultOpen}
          content={block.content}
          renderInlineMd={renderNestedMarkdown}
        />
      );

    case 'steps':
      return (
        <ol className="my-6 !list-none !pl-0 space-y-4">
          {block.items.map((step, i) => (
            <li key={`${step.title}-${i}`} className="flex gap-3.5 items-start !mb-0">
              <span className="w-7 h-7 rounded-full border border-[#DCD8CD] dark:border-[#34332E] bg-[#F0EEE8] dark:bg-[#23221E] text-[#1E1D1B] dark:text-[#E6E3DC] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="font-semibold text-[#1E1D1B] dark:text-[#ECEAE4] mb-1">
                  {step.title}
                </div>
                <div
                  className="text-[0.94em] text-[#4A4741] dark:text-[#B8B3A9]"
                  dangerouslySetInnerHTML={{ __html: renderNestedMarkdown(step.content) }}
                />
              </div>
            </li>
          ))}
        </ol>
      );

    case 'cardGroup': {
      const gridClass =
        block.cols === 1
          ? 'grid-cols-1'
          : block.cols === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2';
      return (
        <div className={`my-5 grid gap-3.5 ${gridClass}`}>
          {block.items.map((card, i) => {
            const inner = (
              <div className="h-full rounded-xl border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#FBFBF9] dark:bg-[#1E1D1A] p-4 hover:border-[#CFCBC0] dark:hover:border-[#42403A] transition-colors">
                <div className="flex items-center justify-between gap-2 font-semibold text-[#1E1D1B] dark:text-[#ECEAE4] mb-1.5">
                  <span>{card.title}</span>
                  {card.href && <ExternalLink className="w-3.5 h-3.5 text-[#767168] shrink-0" />}
                </div>
                <div
                  className="text-sm text-[#5C5850] dark:text-[#A6A197]"
                  dangerouslySetInnerHTML={{ __html: renderNestedMarkdown(card.content) }}
                />
              </div>
            );
            const safeHref =
              card.href && !card.href.trim().toLowerCase().startsWith('javascript:')
                ? card.href
                : undefined;
            return safeHref ? (
              <a
                key={`${card.title}-${i}`}
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="!no-underline block"
              >
                {inner}
              </a>
            ) : (
              <div key={`${card.title}-${i}`}>{inner}</div>
            );
          })}
        </div>
      );
    }

    case 'customMdx': {
      const propEntries = Object.entries(block.props);
      return (
        <div className="my-5 rounded-xl border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#201F1C] overflow-hidden">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3.5 py-2 border-b border-[#E4E1D8] dark:border-[#2E2D29] text-xs font-mono text-[#69655D] dark:text-[#9B968D]">
            <span className="font-semibold text-[#1E1D1B] dark:text-[#ECEAE4]">
              &lt;{block.tagName}&gt;
            </span>
            {propEntries.map(([k, v]) => (
              <span key={k} className="text-[#827D73] dark:text-[#868178]">
                {k}=&quot;{v}&quot;
              </span>
            ))}
          </div>
          {block.content && (
            <div
              className="p-4 text-[0.94em] bg-[#FBFBF9] dark:bg-[#1C1B18]"
              dangerouslySetInnerHTML={{ __html: renderNestedMarkdown(block.content) }}
            />
          )}
        </div>
      );
    }
  }
}
