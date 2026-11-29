import { useState } from 'react';
import {
  Check,
  FileText,
  ListTree,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { DocumentTab, HeadingItem } from '../types/app';
import type { Translations } from '../lib/i18n';

interface LeftDrawerProps {
  open: boolean;
  tabs: DocumentTab[];
  activeTabId: string;
  headings: HeadingItem[];
  onSelectTab: (id: string) => void;
  onRenameTab: (id: string, nextTitle: string) => void;
  onCloseTab: (id: string) => void;
  onNewTab: () => void;
  onUploadClick: () => void;
  onSelectHeading: (id: string) => void;
  onOpenFind: () => void;
  onClose: () => void;
  locale: 'id' | 'en';
  t: Translations;
}

type DrawerSection = 'files' | 'outline';

export function LeftDrawer({
  open,
  tabs,
  activeTabId,
  headings,
  onSelectTab,
  onRenameTab,
  onCloseTab,
  onNewTab,
  onUploadClick,
  onSelectHeading,
  onOpenFind,
  onClose,
  locale,
  t,
}: LeftDrawerProps) {
  const [section, setSection] = useState<DrawerSection>('files');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');

  if (!open) return null;

  const startRename = (tab: DocumentTab) => {
    setEditingId(tab.id);
    setDraftTitle(tab.title);
  };

  const commitRename = (id: string) => {
    const clean = draftTitle.trim();
    if (clean) {
      onRenameTab(id, clean);
    }
    setEditingId(null);
  };

  const formatUpdated = (ts: number) => {
    try {
      return new Date(ts).toLocaleTimeString(locale === 'id' ? 'id-ID' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const panelBody = (
    <div className="flex flex-col h-full bg-[#F0EEE8] dark:bg-[#1E1D1A] text-[#1E1D1B] dark:text-[#E6E3DC]">
      {/* Drawer Header */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-[#E4E1D8] dark:border-[#2E2D29] shrink-0">
        <span className="text-sm font-bold tracking-tight">MarkdownX.my.id</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="w-9 h-9 md:w-7 md:h-7 rounded-lg inline-flex items-center justify-center text-[#69655D] dark:text-[#9B968D] hover:bg-[#E4E1D8] dark:hover:bg-[#2B2A26] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Section Switcher: Dokumen | Daftar Isi */}
      <div className="p-3 pb-2 shrink-0">
        <div
          role="tablist"
          aria-label={t.menu}
          className="grid grid-cols-2 p-0.5 rounded-lg bg-[#E6E3DA] dark:bg-[#272622]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={section === 'files'}
            onClick={() => setSection('files')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 md:py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              section === 'files'
                ? 'bg-[#FBFBF9] dark:bg-[#34322D] text-[#1E1D1B] dark:text-[#F4F2EC] shadow-2xs'
                : 'text-[#69655D] dark:text-[#9B968D] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.files}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'outline'}
            onClick={() => setSection('outline')}
            className={`inline-flex items-center justify-center gap-1.5 py-2 md:py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
              section === 'outline'
                ? 'bg-[#FBFBF9] dark:bg-[#34322D] text-[#1E1D1B] dark:text-[#F4F2EC] shadow-2xs'
                : 'text-[#69655D] dark:text-[#9B968D] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
            }`}
          >
            <ListTree className="w-3.5 h-3.5" />
            <span>{t.outline}</span>
          </button>
        </div>
      </div>

      {/* Content List */}
      <div className="flex-1 overflow-y-auto mdx-scroll px-3 py-1">
        {section === 'files' ? (
          <div className="space-y-1">
            {tabs.map((tab) => {
              const active = tab.id === activeTabId;
              const isEditing = editingId === tab.id;

              return (
                <div
                  key={tab.id}
                  className={`group flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                    active
                      ? 'bg-[#FBFBF9] dark:bg-[#2B2A25] border border-[#DFDCD2] dark:border-[#393731]'
                      : 'border border-transparent hover:bg-[#E7E4DC]/70 dark:hover:bg-[#262521]'
                  }`}
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitRename(tab.id);
                      }}
                      className="flex-1 flex items-center gap-1 min-w-0"
                    >
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        onBlur={() => commitRename(tab.id)}
                        autoFocus
                        aria-label={t.rename}
                        className="flex-1 min-w-0 px-2 py-1 text-xs rounded border border-[#CFCBC0] dark:border-[#44423B] bg-[#F7F6F2] dark:bg-[#181715] text-[#1E1D1B] dark:text-[#E6E3DC] focus:outline-none"
                      />
                      <button
                        type="submit"
                        aria-label={t.confirm}
                        className="w-7 h-7 rounded inline-flex items-center justify-center text-[#1E1D1B] dark:text-[#E6E3DC] cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(tab.id);
                          if (window.innerWidth < 1024) onClose();
                        }}
                        className="flex-1 min-w-0 text-left py-1 cursor-pointer"
                      >
                        <div
                          className={`text-[13px] truncate ${
                            active
                              ? 'font-semibold text-[#1E1D1B] dark:text-[#F4F2EC]'
                              : 'font-medium text-[#4A4741] dark:text-[#C5C0B6]'
                          }`}
                        >
                          {tab.title}
                        </div>
                        <div className="text-[11px] text-[#7A756C] dark:text-[#868178] tabular-nums mt-0.5">
                          {t.lastSavedAt} · {formatUpdated(tab.updatedAt)}
                        </div>
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => startRename(tab)}
                          aria-label={`${t.rename} ${tab.title}`}
                          className="w-8 h-8 md:w-7 md:h-7 rounded-md inline-flex items-center justify-center text-[#69655D] dark:text-[#9B968D] hover:bg-[#E4E1D8] dark:hover:bg-[#35342F] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onCloseTab(tab.id)}
                          aria-label={`${t.close} ${tab.title}`}
                          className="w-8 h-8 md:w-7 md:h-7 rounded-md inline-flex items-center justify-center text-[#69655D] dark:text-[#9B968D] hover:text-[#9A3F38] dark:hover:text-[#DC8A82] hover:bg-[#E4E1D8] dark:hover:bg-[#35342F] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ) : headings.length === 0 ? (
          <p className="text-xs text-[#7A756C] dark:text-[#868178] px-2.5 py-6 leading-relaxed">
            {t.noHeadings}
          </p>
        ) : (
          <nav aria-label={t.outline} className="space-y-0.5 py-1">
            {headings.map((h) => {
              const indent =
                h.level <= 1
                  ? 'pl-2.5 font-semibold text-[#1E1D1B] dark:text-[#F4F2EC]'
                  : h.level === 2
                    ? 'pl-4 font-medium text-[#3D3B37] dark:text-[#D5D1C8]'
                    : h.level === 3
                      ? 'pl-7 text-[#5C5850] dark:text-[#ACA79D]'
                      : 'pl-10 text-[#7A756C] dark:text-[#8B867D]';
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => {
                    onSelectHeading(h.id);
                    if (window.innerWidth < 1024) onClose();
                  }}
                  className={`w-full text-left py-2 pr-2.5 rounded-lg text-[13px] leading-snug hover:bg-[#E6E3DA] dark:hover:bg-[#292824] transition-colors truncate cursor-pointer min-h-[38px] md:min-h-[34px] ${indent}`}
                >
                  {h.text}
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Bottom Quick Actions (Upload, New, Mobile Search) */}
      <div className="p-3 border-t border-[#E4E1D8] dark:border-[#2E2D29] space-y-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onOpenFind();
            if (window.innerWidth < 1024) onClose();
          }}
          className="md:hidden w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg border border-[#DCD8CD] dark:border-[#34332E] bg-[#F7F6F2] dark:bg-[#252420] text-[#1E1D1B] dark:text-[#E6E3DC] text-xs font-medium cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span>{t.searchPlaceholder}</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onNewTab();
              if (window.innerWidth < 1024) onClose();
            }}
            className="inline-flex items-center justify-center gap-1.5 h-10 md:h-9 rounded-lg border border-[#DCD8CD] dark:border-[#34332E] bg-[#FBFBF9] dark:bg-[#262521] hover:bg-[#EFECE4] dark:hover:bg-[#2F2E29] text-[#1E1D1B] dark:text-[#E6E3DC] text-xs font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.newDoc}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onUploadClick();
              if (window.innerWidth < 1024) onClose();
            }}
            className="inline-flex items-center justify-center gap-1.5 h-10 md:h-9 rounded-lg bg-[#242320] hover:bg-[#35332F] dark:bg-[#E6E3DC] dark:hover:bg-[#D5D1C7] text-[#F7F6F2] dark:text-[#181715] text-xs font-medium transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.uploadFile}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop docked left sidebar */}
      <aside
        aria-label={t.menu}
        className="hidden lg:block w-64 shrink-0 border-r border-[#E4E1D8] dark:border-[#2E2D29] h-full no-print"
      >
        {panelBody}
      </aside>

      {/* Mobile & Tablet slide-over drawer */}
      <div
        className="fixed inset-0 z-50 lg:hidden flex bg-[#181715]/45 backdrop-blur-[1px] no-print"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.menu}
          onClick={(e) => e.stopPropagation()}
          className="w-[82vw] max-w-[300px] h-full border-r border-[#E4E1D8] dark:border-[#2E2D29] shadow-2xl"
        >
          {panelBody}
        </div>
      </div>
    </>
  );
}
