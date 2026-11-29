import type { AppSettings, CustomSyntaxRule, DocumentTab, ToolbarActionId } from '../types/app';
import { SAMPLE_MDX_CONTENT } from './sampleDocuments';

export const SETTINGS_STORAGE_KEY = 'markdownx_settings_v1';
export const TABS_STORAGE_KEY = 'markdownx_tabs_v1';
export const ACTIVE_TAB_STORAGE_KEY = 'markdownx_active_tab_v1';

export const DEFAULT_VISIBLE_TOOLBAR_ACTIONS: ToolbarActionId[] = [
  'undo',
  'redo',
  'h1',
  'h2',
  'bold',
  'italic',
  'inlineCode',
  'link',
  'bulletList',
  'taskList',
  'blockquote',
  'table',
  'codeBlock',
  'callout',
  'tabs',
  'accordion',
  'inlineMath',
  'mermaid',
  'highlight',
];

export const DEFAULT_CUSTOM_RULES: CustomSyntaxRule[] = [
  {
    id: 'rule-wikilink',
    name: 'Wiki Link [[Topik]]',
    pattern: '\\[\\[([^\\]]+)\\]\\]',
    replacement: '**$1**',
    enabled: true,
    example: '[[Panduan MDX]]',
  },
  {
    id: 'rule-todo-tag',
    name: 'Penanda @todo',
    pattern: '@todo\\b',
    replacement: '<mark>TODO</mark>',
    enabled: true,
    example: '@todo periksa kembali bagian ini',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  defaultView: 'split',
  splitRatio: 48,
  fontStyle: 'sans',
  textSize: 'base',
  readingWidth: 'normal',
  lineSpacing: 'comfortable',
  locale: 'id',
  showStats: {
    reading: true,
    words: true,
    characters: false,
  },
  showFormattingToolbar: true,
  showLineNumbers: true,
  wordWrap: true,
  syncScroll: true,
  showLastSaved: true,
  confirmBeforeClosing: true,
  extensions: {
    mdxComponents: true,
    callouts: true,
    math: true,
    mermaid: true,
    highlightAndScripts: true,
  },
  visibleToolbarActions: DEFAULT_VISIBLE_TOOLBAR_ACTIONS,
  customRules: DEFAULT_CUSTOM_RULES,
};

export function createDefaultTabs(): DocumentTab[] {
  return [
    {
      id: 'tab-welcome',
      title: 'Panduan.mdx',
      content: SAMPLE_MDX_CONTENT,
      updatedAt: Date.now(),
    },
  ];
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      showStats: {
        ...DEFAULT_SETTINGS.showStats,
        ...(parsed.showStats ?? {}),
      },
      extensions: {
        ...DEFAULT_SETTINGS.extensions,
        ...(parsed.extensions ?? {}),
      },
      visibleToolbarActions: Array.isArray(parsed.visibleToolbarActions)
        ? parsed.visibleToolbarActions
        : DEFAULT_SETTINGS.visibleToolbarActions,
      customRules: Array.isArray(parsed.customRules)
        ? parsed.customRules
        : DEFAULT_SETTINGS.customRules,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTabs(): { tabs: DocumentTab[]; activeTabId: string } {
  try {
    const rawTabs = localStorage.getItem(TABS_STORAGE_KEY);
    const savedActive = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
    if (!rawTabs) {
      const defaults = createDefaultTabs();
      return { tabs: defaults, activeTabId: defaults[0].id };
    }
    const parsed = JSON.parse(rawTabs) as DocumentTab[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const defaults = createDefaultTabs();
      return { tabs: defaults, activeTabId: defaults[0].id };
    }
    const validTabs = parsed.filter(
      (t) => t && typeof t.id === 'string' && typeof t.title === 'string' && typeof t.content === 'string'
    );
    if (validTabs.length === 0) {
      const defaults = createDefaultTabs();
      return { tabs: defaults, activeTabId: defaults[0].id };
    }
    const activeTabId =
      savedActive && validTabs.some((t) => t.id === savedActive)
        ? savedActive
        : validTabs[0].id;
    return { tabs: validTabs, activeTabId };
  } catch {
    const defaults = createDefaultTabs();
    return { tabs: defaults, activeTabId: defaults[0].id };
  }
}

export function saveTabs(tabs: DocumentTab[], activeTabId: string): void {
  try {
    localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(tabs));
    localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, activeTabId);
  } catch {
    // Ignore storage quota errors
  }
}
