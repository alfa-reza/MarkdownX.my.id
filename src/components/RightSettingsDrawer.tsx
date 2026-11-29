import { useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  FileCode,
  FileText,
  Monitor,
  Moon,
  Plus,
  Printer,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  FontStyle,
  LineSpacing,
  Locale,
  ReadingWidth,
  TextSize,
  ThemeMode,
  ViewMode,
} from '../types/app';
import type { Translations } from '../lib/i18n';

interface RightSettingsDrawerProps {
  open: boolean;
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
  onExportMd: () => void;
  onExportMdx: () => void;
  onExportHtml: () => void;
  onPrint: () => void;
  onCopyMarkdown: () => void;
  onCopyHtml: () => void;
  onRequestClear: () => void;
  t: Translations;
}

type PanelSection = 'reading' | 'editor' | 'syntax' | 'export';

function NeutralSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5.5 w-10 shrink-0 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E1D1B] dark:focus-visible:outline-[#E6E3DC] focus-visible:outline-offset-2 ${
        checked
          ? 'bg-[#242320] dark:bg-[#E6E3DC]'
          : 'bg-[#DBD7CC] dark:bg-[#35332E]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4.5 w-4.5 transform rounded-full transition-transform mt-0.5 ${
          checked
            ? 'translate-x-5 bg-[#F7F6F2] dark:bg-[#181715]'
            : 'translate-x-0.5 bg-[#FBFBF9] dark:bg-[#9B968D]'
        }`}
      />
    </button>
  );
}

function SegmentedRow<T extends string>({
  value,
  options,
  onSelect,
}: {
  value: T;
  options: Array<{ val: T; label: string; icon?: typeof Sun }>;
  onSelect: (val: T) => void;
}) {
  return (
    <div
      className="grid gap-1 p-1 rounded-lg bg-[#EAE7DF] dark:bg-[#262521] border border-[#E0DDD4] dark:border-[#32302B]"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map(({ val, label, icon: Icon }) => {
        const active = value === val;
        return (
          <button
            key={val}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(val)}
            className={`inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer min-h-[34px] ${
              active
                ? 'bg-[#FBFBF9] dark:bg-[#36342F] text-[#1E1D1B] dark:text-[#F4F2EC] shadow-2xs'
                : 'text-[#69655D] dark:text-[#9B968D] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function RightSettingsDrawer({
  open,
  settings,
  onChange,
  onClose,
  onExportMd,
  onExportMdx,
  onExportHtml,
  onPrint,
  onCopyMarkdown,
  onCopyHtml,
  onRequestClear,
  t,
}: RightSettingsDrawerProps) {
  const [section, setSection] = useState<PanelSection>('reading');
  const [newRuleName, setNewRuleName] = useState('');
  const [newRulePattern, setNewRulePattern] = useState('');
  const [newRuleReplacement, setNewRuleReplacement] = useState('');
  const [regexError, setRegexError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    const pattern = newRulePattern.trim();
    if (!pattern) return;
    try {
      new RegExp(pattern, 'g');
    } catch {
      setRegexError(t.invalidRegex);
      return;
    }
    setRegexError(null);
    update('customRules', [
      ...settings.customRules,
      {
        id: `rule-${Date.now()}`,
        name: newRuleName.trim() || pattern,
        pattern,
        replacement: newRuleReplacement,
        enabled: true,
        example: '',
      },
    ]);
    setNewRuleName('');
    setNewRulePattern('');
    setNewRuleReplacement('');
  };

  const triggerCopy = (kind: 'md' | 'html') => {
    if (kind === 'md') onCopyMarkdown();
    else onCopyHtml();
    setCopiedKey(kind);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#181715]/45 backdrop-blur-[1px] no-print"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.settings}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[380px] h-full flex flex-col bg-[#F7F6F2] dark:bg-[#1C1B18] border-l border-[#E4E1D8] dark:border-[#2E2D29] shadow-2xl"
      >
        {/* Header */}
        <div className="h-12 px-4 flex items-center justify-between border-b border-[#E4E1D8] dark:border-[#2E2D29] shrink-0">
          <h2 className="text-sm font-semibold text-[#1E1D1B] dark:text-[#ECEAE4]">
            {t.settings}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 md:w-8 md:h-8 rounded-lg inline-flex items-center justify-center text-[#69655D] dark:text-[#9B968D] hover:bg-[#EAE7DF] dark:hover:bg-[#282723] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          className="flex items-center gap-1 px-3 py-2 border-b border-[#E4E1D8] dark:border-[#2E2D29] overflow-x-auto mdx-scroll shrink-0 bg-[#F2F0EA] dark:bg-[#181715]"
        >
          {(
            [
              { id: 'reading', label: t.settingsReading },
              { id: 'editor', label: t.settingsEditor },
              { id: 'syntax', label: t.settingsCustomSyntax },
              { id: 'export', label: t.settingsExport },
            ] as const
          ).map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSection(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#242320] dark:bg-[#E6E3DC] text-[#F7F6F2] dark:text-[#181715]'
                    : 'text-[#69655D] dark:text-[#9B968D] hover:text-[#1E1D1B] dark:hover:text-[#E6E3DC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto mdx-scroll p-4 pb-8 space-y-5">
          {section === 'reading' && (
            <>
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.appearance}
                </label>
                <SegmentedRow<ThemeMode>
                  value={settings.theme}
                  onSelect={(val) => update('theme', val)}
                  options={[
                    { val: 'system', label: t.themeSystem, icon: Monitor },
                    { val: 'light', label: t.themeLight, icon: Sun },
                    { val: 'dark', label: t.themeDark, icon: Moon },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.readingStyle}
                </label>
                <SegmentedRow<FontStyle>
                  value={settings.fontStyle}
                  onSelect={(val) => update('fontStyle', val)}
                  options={[
                    { val: 'sans', label: t.fontSans },
                    { val: 'serif', label: t.fontSerif },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.textSize}
                </label>
                <SegmentedRow<TextSize>
                  value={settings.textSize}
                  onSelect={(val) => update('textSize', val)}
                  options={[
                    { val: 'sm', label: 'A-' },
                    { val: 'base', label: 'A' },
                    { val: 'lg', label: 'A+' },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.lineSpacing}
                </label>
                <SegmentedRow<LineSpacing>
                  value={settings.lineSpacing}
                  onSelect={(val) => update('lineSpacing', val)}
                  options={[
                    { val: 'compact', label: t.spacingCompact },
                    { val: 'comfortable', label: t.spacingComfortable },
                    { val: 'relaxed', label: t.spacingRelaxed },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.readingWidth}
                </label>
                <SegmentedRow<ReadingWidth>
                  value={settings.readingWidth}
                  onSelect={(val) => update('readingWidth', val)}
                  options={[
                    { val: 'narrow', label: t.widthNarrow },
                    { val: 'normal', label: t.widthNormal },
                    { val: 'wide', label: t.widthWide },
                  ]}
                />
              </div>

              <div className="pt-2 border-t border-[#E4E1D8] dark:border-[#2E2D29] space-y-2.5">
                <div className="text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.docStats}
                </div>
                {(
                  [
                    { key: 'reading', label: t.statReading },
                    { key: 'words', label: t.statWords },
                    { key: 'characters', label: t.statChars },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3 py-0.5">
                    <span className="text-sm text-[#1E1D1B] dark:text-[#E6E3DC]">
                      {item.label}
                    </span>
                    <NeutralSwitch
                      checked={settings.showStats[item.key]}
                      onChange={(val) =>
                        update('showStats', { ...settings.showStats, [item.key]: val })
                      }
                      label={item.label}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'editor' && (
            <>
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.defaultView}
                </label>
                <SegmentedRow<ViewMode>
                  value={settings.defaultView}
                  onSelect={(val) => update('defaultView', val)}
                  options={[
                    { val: 'preview', label: t.preview },
                    { val: 'split', label: t.split },
                    { val: 'editor', label: t.editor },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#5C5850] dark:text-[#A09B91]">
                  <span className="font-medium">{t.splitRatio}</span>
                  <span className="font-mono tabular-nums">
                    {settings.splitRatio}% : {100 - settings.splitRatio}%
                  </span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={70}
                  step={2}
                  value={settings.splitRatio}
                  onChange={(e) => update('splitRatio', Number(e.target.value))}
                  aria-label={t.splitRatio}
                  className="w-full accent-[#242320] dark:accent-[#E6E3DC] cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#5C5850] dark:text-[#A09B91]">
                  {t.languageLabel}
                </label>
                <SegmentedRow<Locale>
                  value={settings.locale}
                  onSelect={(val) => update('locale', val)}
                  options={[
                    { val: 'id', label: 'Indonesia' },
                    { val: 'en', label: 'English' },
                  ]}
                />
              </div>

              <div className="pt-2 border-t border-[#E4E1D8] dark:border-[#2E2D29] space-y-3">
                {(
                  [
                    { key: 'showFormattingToolbar', label: t.formattingShortcuts },
                    { key: 'showLineNumbers', label: t.lineNumbers },
                    { key: 'wordWrap', label: t.wordWrapLabel },
                    { key: 'syncScroll', label: t.syncScrollLabel },
                    { key: 'showLastSaved', label: t.lastSavedToggle },
                    { key: 'confirmBeforeClosing', label: t.confirmCloseToggle },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3">
                    <span className="text-sm text-[#1E1D1B] dark:text-[#E6E3DC]">
                      {item.label}
                    </span>
                    <NeutralSwitch
                      checked={settings[item.key]}
                      onChange={(val) => update(item.key, val)}
                      label={item.label}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {section === 'syntax' && (
            <>
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#5C5850] dark:text-[#A09B91]">
                  {t.builtInSyntaxTitle}
                </div>
                {(
                  [
                    { key: 'mdxComponents', title: t.extMdx, desc: t.extMdxDesc },
                    { key: 'callouts', title: t.extCallouts, desc: t.extCalloutsDesc },
                    { key: 'math', title: t.extMath, desc: t.extMathDesc },
                    { key: 'mermaid', title: t.extMermaid, desc: t.extMermaidDesc },
                    { key: 'highlightAndScripts', title: t.extHighlight, desc: t.extHighlightDesc },
                  ] as const
                ).map((ext) => (
                  <div
                    key={ext.key}
                    className="flex items-start justify-between gap-3 py-1"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#1E1D1B] dark:text-[#E6E3DC]">
                        {ext.title}
                      </div>
                      <div className="text-xs text-[#69655D] dark:text-[#9B968D] leading-relaxed">
                        {ext.desc}
                      </div>
                    </div>
                    <NeutralSwitch
                      checked={settings.extensions[ext.key]}
                      onChange={(val) =>
                        update('extensions', { ...settings.extensions, [ext.key]: val })
                      }
                      label={ext.title}
                    />
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E4E1D8] dark:border-[#2E2D29] space-y-3">
                <div>
                  <div className="text-xs font-semibold text-[#5C5850] dark:text-[#A09B91]">
                    {t.customRulesTitle}
                  </div>
                  <p className="text-xs text-[#69655D] dark:text-[#9B968D] mt-0.5 leading-relaxed">
                    {t.customRulesDesc}
                  </p>
                </div>

                {settings.customRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between gap-2.5 rounded-lg border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#23221E] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#1E1D1B] dark:text-[#E6E3DC] truncate">
                        {rule.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#69655D] dark:text-[#9B968D] truncate">
                        /{rule.pattern}/g → {rule.replacement}
                      </div>
                    </div>
                    <NeutralSwitch
                      checked={rule.enabled}
                      onChange={() =>
                        update(
                          'customRules',
                          settings.customRules.map((r) =>
                            r.id === rule.id ? { ...r, enabled: !r.enabled } : r
                          )
                        )
                      }
                      label={rule.name}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        update(
                          'customRules',
                          settings.customRules.filter((r) => r.id !== rule.id)
                        )
                      }
                      aria-label={`${t.deleteRule} ${rule.name}`}
                      className="w-8 h-8 rounded-md inline-flex items-center justify-center text-[#69655D] hover:text-[#9A3F38] dark:hover:text-[#DC8A82] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <form
                  onSubmit={handleAddRule}
                  className="space-y-2 rounded-lg border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#FBFBF9] dark:bg-[#23221E] p-3"
                >
                  <input
                    type="text"
                    value={newRuleName}
                    onChange={(e) => setNewRuleName(e.target.value)}
                    placeholder={t.ruleNamePlaceholder}
                    className="w-full px-2.5 py-2 rounded-md border border-[#DCD8CD] dark:border-[#34332E] bg-[#F7F6F2] dark:bg-[#181715] text-xs text-[#1E1D1B] dark:text-[#E6E3DC] placeholder:text-[#888379] focus:outline-none focus:border-[#5C5850]"
                  />
                  <input
                    type="text"
                    value={newRulePattern}
                    onChange={(e) => {
                      setNewRulePattern(e.target.value);
                      if (regexError) setRegexError(null);
                    }}
                    placeholder={t.rulePatternPlaceholder}
                    required
                    className="w-full px-2.5 py-2 rounded-md border border-[#DCD8CD] dark:border-[#34332E] bg-[#F7F6F2] dark:bg-[#181715] font-mono text-xs text-[#1E1D1B] dark:text-[#E6E3DC] placeholder:text-[#888379] focus:outline-none focus:border-[#5C5850]"
                  />
                  <input
                    type="text"
                    value={newRuleReplacement}
                    onChange={(e) => setNewRuleReplacement(e.target.value)}
                    placeholder={t.ruleReplacementPlaceholder}
                    required
                    className="w-full px-2.5 py-2 rounded-md border border-[#DCD8CD] dark:border-[#34332E] bg-[#F7F6F2] dark:bg-[#181715] font-mono text-xs text-[#1E1D1B] dark:text-[#E6E3DC] placeholder:text-[#888379] focus:outline-none focus:border-[#5C5850]"
                  />
                  {regexError && (
                    <p className="text-xs text-[#9A3F38] dark:text-[#E0958E]">{regexError}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-1.5 h-9 rounded-md bg-[#242320] dark:bg-[#E6E3DC] text-[#F7F6F2] dark:text-[#181715] text-xs font-medium cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.addRule}</span>
                  </button>
                </form>
              </div>
            </>
          )}

          {section === 'export' && (
            <div className="space-y-2">
              {(
                [
                  { label: t.exportMd, icon: FileText, onClick: onExportMd },
                  { label: t.exportMdx, icon: FileCode, onClick: onExportMdx },
                  { label: t.exportHtml, icon: BookOpen, onClick: onExportHtml },
                  {
                    label: t.printPdf,
                    icon: Printer,
                    onClick: () => {
                      onClose();
                      window.setTimeout(() => onPrint(), 150);
                    },
                  },
                ] as const
              ).map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className="w-full flex items-center gap-3 px-3.5 h-11 rounded-lg border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#FBFBF9] dark:bg-[#23221E] hover:bg-[#EFECE4] dark:hover:bg-[#2B2A25] text-sm font-medium text-[#1E1D1B] dark:text-[#E6E3DC] transition-colors cursor-pointer text-left"
                  >
                    <Icon className="w-4 h-4 text-[#69655D] dark:text-[#9B968D]" />
                    <span>{action.label}</span>
                  </button>
                );
              })}

              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => triggerCopy('md')}
                  className="inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#252420] hover:bg-[#E6E3DA] dark:hover:bg-[#2E2D28] text-xs font-medium text-[#1E1D1B] dark:text-[#E6E3DC] cursor-pointer"
                >
                  {copiedKey === 'md' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'md' ? t.copied : t.copyMd}</span>
                </button>
                <button
                  type="button"
                  onClick={() => triggerCopy('html')}
                  className="inline-flex items-center justify-center gap-1.5 h-10 rounded-lg border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#252420] hover:bg-[#E6E3DA] dark:hover:bg-[#2E2D28] text-xs font-medium text-[#1E1D1B] dark:text-[#E6E3DC] cursor-pointer"
                >
                  {copiedKey === 'html' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'html' ? t.copied : t.copyHtml}</span>
                </button>
              </div>

              <div className="pt-4 mt-4 border-t border-[#E4E1D8] dark:border-[#2E2D29]">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onRequestClear();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg border border-[#E4D5D3] dark:border-[#47302E] bg-[#F7F1F0] dark:bg-[#291F1E] text-[#8E3B35] dark:text-[#DFA09A] text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.clearDoc}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
