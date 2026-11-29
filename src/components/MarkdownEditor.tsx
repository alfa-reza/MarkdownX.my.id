import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowDownUp, WrapText } from 'lucide-react';
import type { AppSettings, ToolbarActionId } from '../types/app';
import type { Translations } from '../lib/i18n';
import { FormattingToolbar } from './FormattingToolbar';

interface MarkdownEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  settings: AppSettings;
  isMobile: boolean;
  mobileFormatOpen: boolean;
  findOpen: boolean;
  onToggleWordWrap: () => void;
  onToggleSyncScroll: () => void;
  showSyncControl: boolean;
  lastSavedAt: number;
  t: Translations;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onScroll?: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

interface SnippetConfig {
  prefix: string;
  suffix?: string;
  placeholder?: string;
  block?: boolean;
}

const SNIPPETS: Partial<Record<ToolbarActionId, SnippetConfig>> = {
  bold: { prefix: '**', suffix: '**', placeholder: 'teks tebal' },
  italic: { prefix: '*', suffix: '*', placeholder: 'teks miring' },
  strikethrough: { prefix: '~~', suffix: '~~', placeholder: 'teks coret' },
  inlineCode: { prefix: '`', suffix: '`', placeholder: 'kode' },
  link: { prefix: '[', suffix: '](https://)', placeholder: 'tautan' },
  image: { prefix: '![', suffix: '](https://)', placeholder: 'deskripsi gambar' },
  h1: { prefix: '# ', placeholder: 'Judul 1', block: true },
  h2: { prefix: '## ', placeholder: 'Judul 2', block: true },
  h3: { prefix: '### ', placeholder: 'Judul 3', block: true },
  bulletList: { prefix: '- ', placeholder: 'Poin daftar', block: true },
  numberedList: { prefix: '1. ', placeholder: 'Langkah pertama', block: true },
  taskList: { prefix: '- [ ] ', placeholder: 'Tugas', block: true },
  blockquote: { prefix: '> ', placeholder: 'Kutipan', block: true },
  hr: { prefix: '\n---\n', block: true },
  table: {
    prefix: '| Kolom 1 | Kolom 2 |\n| :--- | :--- |\n| Data 1 | Data 2 |\n',
    block: true,
  },
  codeBlock: { prefix: '```ts\n', suffix: '\n```', placeholder: '// kode di sini', block: true },
  inlineMath: { prefix: '$', suffix: '$', placeholder: 'E = mc^2' },
  displayMath: { prefix: '$$\n', suffix: '\n$$', placeholder: 'a^2 + b^2 = c^2', block: true },
  mermaid: {
    prefix: '```mermaid\nflowchart LR\n  A[Mulai] --> B[Selesai]\n```',
    block: true,
  },
  callout: {
    prefix: ':::tip[Catatan]\n',
    suffix: '\n:::',
    placeholder: 'Tulis catatan penting di sini.',
    block: true,
  },
  tabs: {
    prefix:
      '<Tabs>\n  <TabItem label="Tab 1">\n    Isi tab pertama.\n  </TabItem>\n  <TabItem label="Tab 2">\n    Isi tab kedua.\n  </TabItem>\n</Tabs>',
    block: true,
  },
  accordion: {
    prefix: '<Accordion title="Judul Lipatan">\n',
    suffix: '\n</Accordion>',
    placeholder: 'Isi penjelasan detail.',
    block: true,
  },
  steps: {
    prefix:
      '<Steps>\n  <Step title="Langkah 1">\n    Penjelasan langkah pertama.\n  </Step>\n  <Step title="Langkah 2">\n    Penjelasan langkah kedua.\n  </Step>\n</Steps>',
    block: true,
  },
  highlight: { prefix: '==', suffix: '==', placeholder: 'sorotan' },
  kbd: { prefix: '<kbd>', suffix: '</kbd>', placeholder: 'Ctrl' },
  sup: { prefix: '^', suffix: '^', placeholder: '2' },
  sub: { prefix: '~', suffix: '~', placeholder: '2' },
};

export function MarkdownEditor({
  value,
  onChange,
  settings,
  isMobile,
  mobileFormatOpen,
  findOpen,
  onToggleWordWrap,
  onToggleSyncScroll,
  showSyncControl,
  lastSavedAt,
  t,
  textareaRef,
  onScroll,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: MarkdownEditorProps) {
  const gutterRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const [lineHeights, setLineHeights] = useState<number[]>([]);
  const [textareaWidth, setTextareaWidth] = useState<number>(0);

  const lines = useMemo(() => (value ? value.split('\n') : ['']), [value]);
  const showDesktopLineNumbers = !isMobile && settings.showLineNumbers;
  const showToolbar = isMobile ? mobileFormatOpen : settings.showFormattingToolbar;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      setTextareaWidth(entries[0]?.contentRect.width ?? 0);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [textareaRef]);

  useLayoutEffect(() => {
    if (!showDesktopLineNumbers || !settings.wordWrap) {
      setLineHeights([]);
      return;
    }
    const mirror = mirrorRef.current;
    if (!mirror) return;
    const children = mirror.children;
    const heights: number[] = [];
    for (let i = 0; i < children.length; i++) {
      heights.push((children[i] as HTMLElement).getBoundingClientRect().height);
    }
    setLineHeights(heights);
  }, [lines, textareaWidth, showDesktopLineNumbers, settings.wordWrap]);

  const applySnippet = (actionId: ToolbarActionId) => {
    if (actionId === 'undo') {
      onUndo();
      return;
    }
    if (actionId === 'redo') {
      onRedo();
      return;
    }

    const snippet = SNIPPETS[actionId];
    const el = textareaRef.current;
    if (!snippet || !el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const innerText = selected || snippet.placeholder || '';

    let leadingNewline = '';
    if (snippet.block && start > 0 && value[start - 1] !== '\n') {
      leadingNewline = '\n\n';
    }

    const inserted = `${leadingNewline}${snippet.prefix}${innerText}${snippet.suffix ?? ''}`;
    const nextValue = value.slice(0, start) + inserted + value.slice(end);
    onChange(nextValue);

    const selectionStart = start + leadingNewline.length + snippet.prefix.length;
    const selectionEnd = selectionStart + innerText.length;

    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(selectionStart, selectionEnd);
    });
  };

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        onToggleWordWrap();
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [onToggleWordWrap]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      applySnippet('bold');
    } else if (mod && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      applySnippet('italic');
    } else if (mod && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      applySnippet('link');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = value.slice(0, start) + '  ' + value.slice(end);
      onChange(next);
      window.requestAnimationFrame(() => {
        el.setSelectionRange(start + 2, start + 2);
      });
    }
  };

  const handleTextareaScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
    onScroll?.();
  };

  const savedTimeString = useMemo(() => {
    try {
      return new Date(lastSavedAt).toLocaleTimeString(settings.locale === 'id' ? 'id-ID' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return '';
    }
  }, [lastSavedAt, settings.locale]);

  const mobileTopOffset = isMobile ? (findOpen ? 'pt-[92px]' : 'pt-12') : '';

  return (
    <div
      className={`flex flex-col h-full min-w-0 bg-[#F7F6F2] dark:bg-[#181715] relative ${mobileTopOffset}`}
    >
      {showToolbar && (
        <FormattingToolbar
          visibleActions={settings.visibleToolbarActions}
          onAction={applySnippet}
          canUndo={canUndo}
          canRedo={canRedo}
          t={t}
        />
      )}

      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {showDesktopLineNumbers && settings.wordWrap && (
          <div
            ref={mirrorRef}
            aria-hidden="true"
            style={{ width: textareaWidth > 0 ? `${textareaWidth}px` : undefined }}
            className="pointer-events-none invisible fixed -left-[9999px] top-0 font-mono text-sm leading-[1.75] whitespace-pre-wrap break-words"
          >
            {lines.map((line, idx) => (
              <div key={idx}>{line.length > 0 ? line : '\u200B'}</div>
            ))}
          </div>
        )}

        {showDesktopLineNumbers && (
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="w-12 shrink-0 select-none overflow-hidden py-5 pr-2.5 text-right font-mono text-sm leading-[1.75] text-[#9A958C] dark:text-[#5B5850] bg-[#F2F0EA] dark:bg-[#1B1A17] border-r border-[#E7E4DC] dark:border-[#262521] tabular-nums"
          >
            {lines.map((_, idx) => (
              <div
                key={idx}
                style={
                  settings.wordWrap && lineHeights[idx]
                    ? { height: `${lineHeights[idx]}px` }
                    : undefined
                }
                className="text-xs leading-[2.05]"
              >
                {idx + 1}
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleTextareaScroll}
          onKeyDown={handleKeyDown}
          placeholder={t.editorPlaceholder}
          spellCheck={false}
          aria-label="Editor Markdown dan MDX"
          wrap={settings.wordWrap ? 'soft' : 'off'}
          className={`flex-1 w-full h-full resize-none border-0 outline-none bg-transparent py-5 px-5 md:px-6 pb-16 md:pb-10 font-mono text-[16px] md:text-sm leading-[1.75] text-[#1E1D1B] dark:text-[#E6E3DC] placeholder:text-[#8E897F] dark:placeholder:text-[#6B675E] mdx-scroll ${
            settings.wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre overflow-x-auto'
          }`}
        />
      </div>

      {/* Quiet desktop-only editor utility strip */}
      <div className="hidden md:flex items-center justify-between gap-2 px-3.5 h-8 shrink-0 border-t border-[#E6E3DA] dark:border-[#272622] bg-[#F2F0EA] dark:bg-[#1C1B18] text-[11px] text-[#69655D] dark:text-[#918C82] no-print">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleWordWrap}
            aria-pressed={settings.wordWrap}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
              settings.wordWrap
                ? 'bg-[#E3E0D6] dark:bg-[#2C2B26] text-[#1E1D1B] dark:text-[#ECEAE4] font-medium'
                : 'hover:bg-[#E7E4DC] dark:hover:bg-[#262521]'
            }`}
          >
            <WrapText className="w-3 h-3" />
            <span>{t.wrap}</span>
          </button>
          {showSyncControl && (
            <button
              type="button"
              onClick={onToggleSyncScroll}
              aria-pressed={settings.syncScroll}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                settings.syncScroll
                  ? 'bg-[#E3E0D6] dark:bg-[#2C2B26] text-[#1E1D1B] dark:text-[#ECEAE4] font-medium'
                  : 'hover:bg-[#E7E4DC] dark:hover:bg-[#262521]'
              }`}
            >
              <ArrowDownUp className="w-3 h-3" />
              <span>{t.syncScroll}</span>
            </button>
          )}
        </div>

        {settings.showLastSaved && savedTimeString && (
          <span className="tabular-nums text-[#7C776E] dark:text-[#7D786F]">
            {t.lastSavedAt} · {savedTimeString}
          </span>
        )}
      </div>
    </div>
  );
}
