import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Minimize2, Upload } from 'lucide-react';
import type { AppSettings, DocumentTab, ViewMode } from './types/app';
import { DICTIONARY } from './lib/i18n';
import { loadSettings, loadTabs, saveSettings, saveTabs } from './lib/storage';
import { calculateDocumentStats, parseDocumentBlocks } from './lib/markdownEngine';
import { buildStandaloneHtml, renderMarkdownToSafeHtml } from './lib/markdownRenderer';
import { SAMPLE_EN_CONTENT, SAMPLE_MDX_CONTENT } from './lib/sampleDocuments';
import { TopBar } from './components/TopBar';
import { LeftDrawer } from './components/LeftDrawer';
import { RightSettingsDrawer } from './components/RightSettingsDrawer';
import { FindBar } from './components/FindBar';
import { MarkdownEditor } from './components/MarkdownEditor';
import { MarkdownPreview } from './components/MarkdownPreview';
import { ConfirmDialog } from './components/ConfirmDialog';

interface HistoryBucket {
  past: string[];
  future: string[];
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [tabState, setTabState] = useState<{ tabs: DocumentTab[]; activeTabId: string }>(() =>
    loadTabs()
  );

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const initialSettings = loadSettings();
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      return initialSettings.defaultView === 'editor' ? 'editor' : 'preview';
    }
    return initialSettings.defaultView;
  });

  const [isDark, setIsDark] = useState<boolean>(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [mobileFormatOpen, setMobileFormatOpen] = useState<boolean>(false);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [hiddenOnMobileScroll, setHiddenOnMobileScroll] = useState<boolean>(false);
  const [readProgress, setReadProgress] = useState<number>(0);

  // Find in document
  const [findOpen, setFindOpen] = useState<boolean>(false);
  const [findQuery, setFindQuery] = useState<string>('');
  const [findIndex, setFindIndex] = useState<number>(0);

  const [isDraggingFile, setIsDraggingFile] = useState<boolean>(false);
  const [pendingCloseTabId, setPendingCloseTabId] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);
  const [historyMap, setHistoryMap] = useState<Record<string, HistoryBucket>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorTextareaRef = useRef<HTMLTextAreaElement>(null);
  const previewScrollRef = useRef<HTMLDivElement>(null);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const isSyncingScrollRef = useRef<boolean>(false);
  const lastPreviewScrollTopRef = useRef<number>(0);

  const t = DICTIONARY[settings.locale];
  const { tabs, activeTabId } = tabState;
  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId]
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const dark =
        settings.theme === 'dark' || (settings.theme === 'system' && media.matches);
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
    };
    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [settings.theme]);

  // Keep mobile state synced on resize
  useEffect(() => {
    const onResize = () => {
      const mobileNow = window.innerWidth < 768;
      setIsMobile(mobileNow);
      if (mobileNow && viewMode === 'split') {
        setViewMode('preview');
      }
      if (!mobileNow) {
        setHiddenOnMobileScroll(false);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [viewMode]);

  // Keyboard shortcuts: Ctrl/Cmd+F for Find, Escape to exit Focus Mode or Find
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFindOpen(true);
        setHiddenOnMobileScroll(false);
      } else if (e.key === 'Escape') {
        if (findOpen) setFindOpen(false);
        else if (focusMode) setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [findOpen, focusMode]);

  // Persist settings & tabs locally
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveTabs(tabs, activeTabId);
  }, [tabs, activeTabId]);

  const parsedDocument = useMemo(
    () =>
      parseDocumentBlocks(activeTab?.content ?? '', {
        enableMdxComponents: settings.extensions.mdxComponents,
        enableCallouts: settings.extensions.callouts,
        enableMermaid: settings.extensions.mermaid,
        customRules: settings.customRules,
      }),
    [
      activeTab?.content,
      settings.extensions.mdxComponents,
      settings.extensions.callouts,
      settings.extensions.mermaid,
      settings.customRules,
    ]
  );

  const stats = useMemo(
    () => calculateDocumentStats(activeTab?.content ?? ''),
    [activeTab?.content]
  );

  // Match positions for Find-in-Document
  const matchPositions = useMemo(() => {
    const q = findQuery.trim().toLowerCase();
    const content = activeTab?.content ?? '';
    if (!q || !content) return [];
    const lower = content.toLowerCase();
    const indices: number[] = [];
    let pos = 0;
    while (pos < lower.length) {
      const idx = lower.indexOf(q, pos);
      if (idx === -1) break;
      indices.push(idx);
      pos = idx + q.length;
    }
    return indices;
  }, [findQuery, activeTab?.content]);

  useEffect(() => {
    setFindIndex(0);
  }, [findQuery, activeTabId]);

  const jumpToMatch = useCallback(
    (idx: number) => {
      if (matchPositions.length === 0) return;
      const wrapped = ((idx % matchPositions.length) + matchPositions.length) % matchPositions.length;
      setFindIndex(wrapped);
      const charPos = matchPositions[wrapped];
      const editor = editorTextareaRef.current;
      const content = activeTab?.content ?? '';

      if (editor && (viewMode === 'editor' || viewMode === 'split')) {
        editor.focus();
        editor.setSelectionRange(charPos, charPos + findQuery.trim().length);
        const ratio = content.length > 0 ? charPos / content.length : 0;
        editor.scrollTop = Math.max(0, ratio * editor.scrollHeight - editor.clientHeight / 3);
      } else if (previewScrollRef.current && content.length > 0) {
        const ratio = charPos / content.length;
        const preview = previewScrollRef.current;
        preview.scrollTo({
          top: Math.max(0, ratio * (preview.scrollHeight - preview.clientHeight)),
          behavior: 'smooth',
        });
      }
    },
    [matchPositions, activeTab?.content, viewMode, findQuery]
  );

  const updateActiveContent = useCallback(
    (nextContent: string, recordHistory = true) => {
      if (!activeTab) return;
      const prevContent = activeTab.content;
      if (prevContent === nextContent) return;

      if (recordHistory) {
        setHistoryMap((prev) => {
          const bucket = prev[activeTab.id] ?? { past: [], future: [] };
          const nextPast = [...bucket.past.slice(-39), prevContent];
          return { ...prev, [activeTab.id]: { past: nextPast, future: [] } };
        });
      }

      setTabState((prev) => ({
        ...prev,
        tabs: prev.tabs.map((tab) =>
          tab.id === activeTab.id
            ? { ...tab, content: nextContent, updatedAt: Date.now() }
            : tab
        ),
      }));
    },
    [activeTab]
  );

  const activeHistory = activeTab ? historyMap[activeTab.id] : undefined;

  const handleUndo = () => {
    if (!activeTab || !activeHistory || activeHistory.past.length === 0) return;
    const previous = activeHistory.past[activeHistory.past.length - 1];
    setHistoryMap((prev) => ({
      ...prev,
      [activeTab.id]: {
        past: activeHistory.past.slice(0, -1),
        future: [activeTab.content, ...activeHistory.future.slice(0, 39)],
      },
    }));
    updateActiveContent(previous, false);
  };

  const handleRedo = () => {
    if (!activeTab || !activeHistory || activeHistory.future.length === 0) return;
    const next = activeHistory.future[0];
    setHistoryMap((prev) => ({
      ...prev,
      [activeTab.id]: {
        past: [...activeHistory.past.slice(-39), activeTab.content],
        future: activeHistory.future.slice(1),
      },
    }));
    updateActiveContent(next, false);
  };

  const handleNewTab = () => {
    const nextNum = tabs.length + 1;
    const newTab: DocumentTab = {
      id: `tab-${Date.now()}`,
      title: `Dokumen-${nextNum}.mdx`,
      content: '',
      updatedAt: Date.now(),
    };
    setTabState((prev) => ({
      tabs: [...prev.tabs, newTab],
      activeTabId: newTab.id,
    }));
    setHiddenOnMobileScroll(false);
    if (isMobile) {
      setViewMode('editor');
    }
  };

  const handleRenameTab = (id: string, nextTitle: string) => {
    setTabState((prev) => ({
      ...prev,
      tabs: prev.tabs.map((tab) => (tab.id === id ? { ...tab, title: nextTitle } : tab)),
    }));
  };

  const performCloseTab = (id: string) => {
    setTabState((prev) => {
      if (prev.tabs.length <= 1) {
        const blank: DocumentTab = {
          id: `tab-${Date.now()}`,
          title: 'Dokumen-1.mdx',
          content: '',
          updatedAt: Date.now(),
        };
        return { tabs: [blank], activeTabId: blank.id };
      }
      const idx = prev.tabs.findIndex((item) => item.id === id);
      const nextTabs = prev.tabs.filter((item) => item.id !== id);
      const nextActive =
        prev.activeTabId === id
          ? nextTabs[Math.max(0, idx - 1)]?.id ?? nextTabs[0].id
          : prev.activeTabId;
      return { tabs: nextTabs, activeTabId: nextActive };
    });
  };

  const handleRequestCloseTab = (id: string) => {
    const target = tabs.find((item) => item.id === id);
    if (settings.confirmBeforeClosing && target && target.content.trim().length > 0) {
      setPendingCloseTabId(id);
      return;
    }
    performCloseTab(id);
  };

  const openUploadedFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newTabs: DocumentTab[] = [];

    for (const file of Array.from(fileList)) {
      const text = await file.text();
      newTabs.push({
        id: `tab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: file.name || 'Dokumen.mdx',
        content: text,
        updatedAt: Date.now(),
      });
    }

    if (newTabs.length > 0) {
      setTabState((prev) => {
        if (prev.tabs.length === 1 && prev.tabs[0].content.trim() === '') {
          return { tabs: newTabs, activeTabId: newTabs[0].id };
        }
        return {
          tabs: [...prev.tabs, ...newTabs],
          activeTabId: newTabs[newTabs.length - 1].id,
        };
      });
      setHiddenOnMobileScroll(false);
      if (isMobile) {
        setViewMode('preview');
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void openUploadedFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDraggingFile) setIsDraggingFile(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget === e.target) {
      setIsDraggingFile(false);
    }
  };

  const handleLoadSample = () => {
    updateActiveContent(settings.locale === 'id' ? SAMPLE_MDX_CONTENT : SAMPLE_EN_CONTENT);
  };

  // Synchronized scroll + reading progress + mobile auto-hide header
  const handleEditorScroll = () => {
    if (!settings.syncScroll || viewMode !== 'split' || isSyncingScrollRef.current) return;
    const editor = editorTextareaRef.current;
    const preview = previewScrollRef.current;
    if (!editor || !preview) return;
    const maxEditor = editor.scrollHeight - editor.clientHeight;
    if (maxEditor <= 0) return;
    const ratio = editor.scrollTop / maxEditor;
    isSyncingScrollRef.current = true;
    preview.scrollTop = ratio * (preview.scrollHeight - preview.clientHeight);
    window.requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  };

  const handlePreviewScroll = () => {
    const preview = previewScrollRef.current;
    if (!preview) return;

    const maxScroll = preview.scrollHeight - preview.clientHeight;
    setReadProgress(maxScroll > 0 ? (preview.scrollTop / maxScroll) * 100 : 0);

    // Auto-hide mobile top bar on scroll down for 100% uninterrupted reading
    if (isMobile && !findOpen) {
      const current = preview.scrollTop;
      const delta = current - lastPreviewScrollTopRef.current;
      if (current <= 40) {
        setHiddenOnMobileScroll(false);
      } else if (delta > 8 && current > 56) {
        setHiddenOnMobileScroll(true);
      } else if (delta < -8) {
        setHiddenOnMobileScroll(false);
      }
      lastPreviewScrollTopRef.current = current;
    }

    if (!settings.syncScroll || viewMode !== 'split' || isSyncingScrollRef.current) return;
    const editor = editorTextareaRef.current;
    if (!editor || maxScroll <= 0) return;
    const ratio = preview.scrollTop / maxScroll;
    isSyncingScrollRef.current = true;
    editor.scrollTop = ratio * (editor.scrollHeight - editor.clientHeight);
    window.requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  };

  // Drag split divider on desktop
  const handleStartSplitResize = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const container = splitContainerRef.current;
    if (!container) return;

    const onMove = (moveEvent: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const pct = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(70, Math.max(30, Math.round(pct)));
      setSettings((prev) => ({ ...prev, splitRatio: clamped }));
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  const scrollToHeading = (id: string) => {
    if (isMobile && viewMode === 'editor') {
      setViewMode('preview');
    }
    window.requestAnimationFrame(() => {
      const container = previewScrollRef.current;
      if (!container) return;
      const el = container.querySelector(`[id="${CSS.escape(id)}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const downloadBlob = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const getBaseFilename = () =>
    (activeTab?.title || 'dokumen').replace(/\.(md|mdx|markdown|txt)$/i, '');

  const getRenderedHtmlForExport = () =>
    renderMarkdownToSafeHtml(activeTab?.content ?? '', {
      enableMath: settings.extensions.math,
      enableHighlightAndScripts: settings.extensions.highlightAndScripts,
    });

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    setHiddenOnMobileScroll(false);
    if (mode !== 'editor') {
      setMobileFormatOpen(false);
    }
  };

  const effectiveViewMode: ViewMode = isMobile && viewMode === 'split' ? 'preview' : viewMode;
  const showEditor = !focusMode && (effectiveViewMode === 'editor' || effectiveViewMode === 'split');
  const showPreview = focusMode || effectiveViewMode === 'preview' || effectiveViewMode === 'split';

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className="h-[100dvh] w-full flex flex-col overflow-hidden bg-[#F7F6F2] dark:bg-[#181715] text-[#1E1D1B] dark:text-[#E6E3DC]"
    >
      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.mdx,.markdown,.txt,text/markdown,text/plain"
        multiple
        className="hidden"
        aria-label={t.uploadFile}
        onChange={(e) => {
          void openUploadedFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Top Bar (auto-hides on mobile scroll down in reader mode, hidden in Focus Mode) */}
      {!focusMode && (
        <TopBar
          activeTitle={activeTab?.title ?? 'Dokumen.mdx'}
          viewMode={effectiveViewMode}
          leftDrawerOpen={leftDrawerOpen}
          mobileFormatOpen={mobileFormatOpen}
          hiddenOnMobileScroll={hiddenOnMobileScroll && effectiveViewMode === 'preview'}
          findOpen={findOpen}
          onToggleLeftDrawer={() => setLeftDrawerOpen((prev) => !prev)}
          onViewModeChange={handleViewModeChange}
          onToggleMobileFormat={() => setMobileFormatOpen((prev) => !prev)}
          onUploadClick={handleUploadClick}
          onToggleFind={() => {
            setFindOpen((prev) => !prev);
            setHiddenOnMobileScroll(false);
          }}
          onEnterFocusMode={() => {
            setFocusMode(true);
            setLeftDrawerOpen(false);
          }}
          onOpenSettings={() => setSettingsOpen(true)}
          t={t}
        />
      )}

      {/* Inline Find Bar */}
      {findOpen && !focusMode && (
        <FindBar
          query={findQuery}
          matchCount={matchPositions.length}
          currentIndex={findIndex}
          onQueryChange={setFindQuery}
          onNext={() => jumpToMatch(findIndex + 1)}
          onPrev={() => jumpToMatch(findIndex - 1)}
          onClose={() => {
            setFindOpen(false);
            setFindQuery('');
          }}
          t={t}
        />
      )}

      {/* Main Workspace */}
      <main className="flex-1 flex min-h-0 overflow-hidden relative">
        {/* Unified Collapsible Left Sidebar / Mobile Drawer (Dokumen & Daftar Isi) */}
        {!focusMode && (
          <LeftDrawer
            open={leftDrawerOpen}
            tabs={tabs}
            activeTabId={activeTab?.id ?? ''}
            headings={parsedDocument.headings}
            onSelectTab={(id) => {
              setTabState((prev) => ({ ...prev, activeTabId: id }));
              setHiddenOnMobileScroll(false);
            }}
            onRenameTab={handleRenameTab}
            onCloseTab={handleRequestCloseTab}
            onNewTab={handleNewTab}
            onUploadClick={handleUploadClick}
            onSelectHeading={scrollToHeading}
            onOpenFind={() => {
              setFindOpen(true);
              setHiddenOnMobileScroll(false);
            }}
            onClose={() => setLeftDrawerOpen(false)}
            locale={settings.locale}
            t={t}
          />
        )}

        {/* Editor & Preview Split Canvas */}
        <div ref={splitContainerRef} className="flex-1 flex min-w-0 min-h-0">
          {showEditor && (
            <section
              aria-label={t.editor}
              style={
                effectiveViewMode === 'split'
                  ? { width: `${settings.splitRatio}%` }
                  : { width: '100%' }
              }
              className="h-full min-w-0 flex flex-col shrink-0 no-print"
            >
              <MarkdownEditor
                value={activeTab?.content ?? ''}
                onChange={(val) => updateActiveContent(val, true)}
                settings={settings}
                isMobile={isMobile}
                mobileFormatOpen={mobileFormatOpen}
                findOpen={findOpen}
                onToggleWordWrap={() =>
                  setSettings((prev) => ({ ...prev, wordWrap: !prev.wordWrap }))
                }
                onToggleSyncScroll={() =>
                  setSettings((prev) => ({ ...prev, syncScroll: !prev.syncScroll }))
                }
                showSyncControl={effectiveViewMode === 'split'}
                lastSavedAt={activeTab?.updatedAt ?? Date.now()}
                t={t}
                textareaRef={editorTextareaRef}
                onScroll={handleEditorScroll}
                canUndo={(activeHistory?.past.length ?? 0) > 0}
                canRedo={(activeHistory?.future.length ?? 0) > 0}
                onUndo={handleUndo}
                onRedo={handleRedo}
              />
            </section>
          )}

          {effectiveViewMode === 'split' && !focusMode && (
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Ubah rasio editor dan pratinjau"
              onMouseDown={handleStartSplitResize}
              className="hidden md:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-[#F0EEE8] dark:bg-[#1E1D1A] hover:bg-[#E4E1D8] dark:hover:bg-[#2C2B26] border-x border-[#E4E1D8] dark:border-[#2E2D29] transition-colors no-print group"
            >
              <span className="w-0.5 h-8 rounded-full bg-[#CFCBC0] dark:bg-[#44423C] group-hover:bg-[#767168] transition-colors" />
            </div>
          )}

          {showPreview && (
            <section aria-label={t.preview} className="flex-1 h-full min-w-0 flex flex-col">
              <MarkdownPreview
                parsed={parsedDocument}
                stats={stats}
                settings={settings}
                isDark={isDark}
                isEmpty={(activeTab?.content ?? '').trim().length === 0}
                isMobile={isMobile}
                findOpen={findOpen}
                readProgress={readProgress}
                t={t}
                scrollRef={previewScrollRef}
                onScroll={handlePreviewScroll}
                onUploadClick={handleUploadClick}
                onLoadSample={handleLoadSample}
              />
            </section>
          )}
        </div>

        {/* Quiet Focus Mode Exit Button */}
        {focusMode && (
          <button
            type="button"
            onClick={() => setFocusMode(false)}
            className="fixed top-4 right-4 z-40 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E0DDD4] dark:border-[#32302B] bg-[#F7F6F2]/90 dark:bg-[#201F1C]/90 text-xs font-medium text-[#5C5850] dark:text-[#B5B0A6] hover:text-[#1E1D1B] dark:hover:text-[#F4F2EC] backdrop-blur-xs transition-colors cursor-pointer no-print"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>{t.exitFocusMode}</span>
          </button>
        )}

        {/* Drag & Drop Overlay */}
        {isDraggingFile && (
          <div className="pointer-events-none absolute inset-0 z-40 bg-[#F7F6F2]/90 dark:bg-[#181715]/90 backdrop-blur-xs flex items-center justify-center p-6">
            <div className="rounded-xl border-2 border-dashed border-[#69655D] dark:border-[#9B968D] bg-[#FBFBF9] dark:bg-[#201F1C] px-8 py-7 text-center">
              <Upload className="w-7 h-7 text-[#1E1D1B] dark:text-[#E6E3DC] mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-[#1E1D1B] dark:text-[#ECEAE4]">
                {t.dropHint}
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Right Slide-Over Settings & Export Drawer */}
      <RightSettingsDrawer
        open={settingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
        onExportMd={() =>
          downloadBlob(`${getBaseFilename()}.md`, activeTab?.content ?? '', 'text/markdown;charset=utf-8')
        }
        onExportMdx={() =>
          downloadBlob(`${getBaseFilename()}.mdx`, activeTab?.content ?? '', 'text/markdown;charset=utf-8')
        }
        onExportHtml={() =>
          downloadBlob(
            `${getBaseFilename()}.html`,
            buildStandaloneHtml(activeTab?.title ?? 'Dokumen', getRenderedHtmlForExport()),
            'text/html;charset=utf-8'
          )
        }
        onPrint={() => window.print()}
        onCopyMarkdown={() => {
          void navigator.clipboard.writeText(activeTab?.content ?? '');
        }}
        onCopyHtml={() => {
          void navigator.clipboard.writeText(getRenderedHtmlForExport());
        }}
        onRequestClear={() => {
          if (activeTab?.content.trim()) {
            setConfirmClearOpen(true);
          }
        }}
        t={t}
      />

      {/* Confirm Delete Tab Dialog */}
      {pendingCloseTabId && (
        <ConfirmDialog
          title={t.closeTabTitle}
          message={t.closeTabMessage}
          confirmLabel={t.closeTabAction}
          cancelLabel={t.cancel}
          onConfirm={() => {
            performCloseTab(pendingCloseTabId);
            setPendingCloseTabId(null);
          }}
          onCancel={() => setPendingCloseTabId(null)}
        />
      )}

      {/* Confirm Clear Document Dialog */}
      {confirmClearOpen && (
        <ConfirmDialog
          title={t.clearDocTitle}
          message={t.clearDocMessage}
          confirmLabel={t.clearDoc}
          cancelLabel={t.cancel}
          onConfirm={() => {
            updateActiveContent('', true);
            setConfirmClearOpen(false);
          }}
          onCancel={() => setConfirmClearOpen(false)}
        />
      )}
    </div>
  );
}
