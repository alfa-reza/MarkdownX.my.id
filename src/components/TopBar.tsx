import {
  BookOpen,
  Columns2,
  Maximize2,
  Menu,
  PanelLeft,
  Pencil,
  Search,
  SlidersHorizontal,
  Type,
  Upload,
} from 'lucide-react';
import type { ViewMode } from '../types/app';
import type { Translations } from '../lib/i18n';

interface TopBarProps {
  activeTitle: string;
  viewMode: ViewMode;
  leftDrawerOpen: boolean;
  mobileFormatOpen: boolean;
  hiddenOnMobileScroll: boolean;
  findOpen: boolean;
  onToggleLeftDrawer: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  onToggleMobileFormat: () => void;
  onUploadClick: () => void;
  onToggleFind: () => void;
  onEnterFocusMode: () => void;
  onOpenSettings: () => void;
  t: Translations;
}

export function TopBar({
  activeTitle,
  viewMode,
  leftDrawerOpen,
  mobileFormatOpen,
  hiddenOnMobileScroll,
  findOpen,
  onToggleLeftDrawer,
  onViewModeChange,
  onToggleMobileFormat,
  onUploadClick,
  onToggleFind,
  onEnterFocusMode,
  onOpenSettings,
  t,
}: TopBarProps) {
  const isMobileEditing = viewMode === 'editor';

  return (
    <header
      className={`fixed md:relative top-0 left-0 right-0 h-12 shrink-0 border-b border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F7F6F2]/95 dark:bg-[#181715]/95 backdrop-blur-sm px-2 sm:px-4 flex items-center justify-between gap-2 z-30 transition-transform duration-200 ease-out no-print ${
        hiddenOnMobileScroll ? '-translate-y-full md:translate-y-0' : 'translate-y-0'
      }`}
    >
      {/* Left Zone: Drawer toggle + Domain/File Title */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 md:flex-initial">
        <button
          type="button"
          onClick={onToggleLeftDrawer}
          aria-label={t.menu}
          aria-expanded={leftDrawerOpen}
          title={t.menu}
          className={`w-10 h-10 md:w-8 md:h-8 rounded-lg inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
            leftDrawerOpen
              ? 'bg-[#E8E5DC] dark:bg-[#2A2925] text-[#1E1D1B] dark:text-[#F4F2EC]'
              : 'text-[#5C5850] dark:text-[#A09B91] hover:bg-[#ECE9E1] dark:hover:bg-[#252420] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
          }`}
        >
          <Menu className="w-[18px] h-[18px] md:hidden" />
          <PanelLeft className="w-4 h-4 hidden md:block" />
        </button>

        {/* Desktop wordmark + active file */}
        <div className="hidden md:flex items-center gap-2.5 min-w-0">
          <span className="text-sm font-bold tracking-tight text-[#1E1D1B] dark:text-[#ECEAE4] whitespace-nowrap shrink-0">
            MarkdownX.my.id
          </span>
          <span aria-hidden="true" className="text-[#C7C2B8] dark:text-[#44423C]">
            /
          </span>
          <span className="text-xs font-medium text-[#69655D] dark:text-[#9B968D] truncate max-w-[200px]">
            {activeTitle}
          </span>
        </div>

        {/* Mobile clean active filename */}
        <button
          type="button"
          onClick={onToggleLeftDrawer}
          className="md:hidden text-left min-w-0 truncate text-sm font-semibold text-[#1E1D1B] dark:text-[#ECEAE4] py-1.5 pr-1 cursor-pointer"
          aria-label={`${t.files}: ${activeTitle}`}
        >
          {activeTitle}
        </button>
      </div>

      {/* Center Zone (Desktop): Calm Neutral View Mode Switch */}
      <div
        role="group"
        aria-label="Mode tampilan"
        className="hidden md:flex items-center p-0.5 rounded-lg bg-[#EDEAE2] dark:bg-[#22211E] border border-[#E2DFD6] dark:border-[#2F2E2A]"
      >
        {(
          [
            { mode: 'preview', label: t.preview, icon: BookOpen },
            { mode: 'split', label: t.split, icon: Columns2 },
            { mode: 'editor', label: t.editor, icon: Pencil },
          ] as const
        ).map(({ mode, label, icon: Icon }) => {
          const active = viewMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => onViewModeChange(mode)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#FBFBF9] dark:bg-[#31302B] text-[#1E1D1B] dark:text-[#F4F2EC] shadow-2xs'
                  : 'text-[#69655D] dark:text-[#9B968D] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Right Zone: Actions */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Mobile Quick Mode Toggle (Baca <-> Edit) */}
        <button
          type="button"
          onClick={() => onViewModeChange(isMobileEditing ? 'preview' : 'editor')}
          aria-label={isMobileEditing ? t.preview : t.editor}
          className="md:hidden inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-[#ECE9E1] dark:bg-[#262521] text-[#1E1D1B] dark:text-[#ECEAE4] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isMobileEditing ? (
            <>
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.preview}</span>
            </>
          ) : (
            <>
              <Pencil className="w-3.5 h-3.5" />
              <span>{t.editor}</span>
            </>
          )}
        </button>

        {/* Mobile opt-in Format Bar Toggle (only in mobile Edit mode) */}
        {isMobileEditing && (
          <button
            type="button"
            onClick={onToggleMobileFormat}
            aria-label={t.formatBar}
            aria-pressed={mobileFormatOpen}
            className={`md:hidden w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
              mobileFormatOpen
                ? 'bg-[#242320] dark:bg-[#E6E3DC] text-[#F7F6F2] dark:text-[#181715]'
                : 'text-[#5C5850] dark:text-[#A09B91] hover:bg-[#ECE9E1] dark:hover:bg-[#252420]'
            }`}
          >
            <Type className="w-4 h-4" />
          </button>
        )}

        {/* Upload Button (Neutral high-contrast charcoal on light, ivory on dark) */}
        <button
          type="button"
          onClick={onUploadClick}
          aria-label={t.uploadFile}
          title={t.uploadFile}
          className="inline-flex items-center justify-center gap-1.5 w-9 h-9 md:w-auto md:h-8 md:px-3 rounded-lg bg-[#242320] hover:bg-[#35332F] dark:bg-[#E6E3DC] dark:hover:bg-[#D5D1C7] text-[#F7F6F2] dark:text-[#181715] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden md:inline">{t.uploadFile}</span>
        </button>

        {/* Desktop Find in Document */}
        <button
          type="button"
          onClick={onToggleFind}
          aria-label={t.search}
          aria-pressed={findOpen}
          title={`${t.search} (Ctrl+F)`}
          className={`hidden md:inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors cursor-pointer ${
            findOpen
              ? 'bg-[#E8E5DC] dark:bg-[#2A2925] text-[#1E1D1B] dark:text-[#F4F2EC]'
              : 'text-[#5C5850] dark:text-[#A09B91] hover:bg-[#ECE9E1] dark:hover:bg-[#252420] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
          }`}
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Desktop Focus / Zen Mode */}
        <button
          type="button"
          onClick={onEnterFocusMode}
          aria-label={t.focusMode}
          title={t.focusMode}
          className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#5C5850] dark:text-[#A09B91] hover:bg-[#ECE9E1] dark:hover:bg-[#252420] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC] transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>

        {/* Preferences & Export Drawer Trigger */}
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={t.settings}
          title={t.settings}
          className="w-9 h-9 md:w-8 md:h-8 rounded-lg inline-flex items-center justify-center text-[#5C5850] dark:text-[#A09B91] hover:bg-[#ECE9E1] dark:hover:bg-[#252420] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC] transition-colors shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
