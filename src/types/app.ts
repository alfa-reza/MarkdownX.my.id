export type ThemeMode = 'system' | 'light' | 'dark';
export type ViewMode = 'editor' | 'split' | 'preview';
export type FontStyle = 'sans' | 'serif';
export type TextSize = 'sm' | 'base' | 'lg';
export type ReadingWidth = 'narrow' | 'normal' | 'wide';
export type LineSpacing = 'compact' | 'comfortable' | 'relaxed';
export type Locale = 'id' | 'en';

export type ToolbarActionId =
  | 'undo'
  | 'redo'
  | 'bold'
  | 'italic'
  | 'strikethrough'
  | 'inlineCode'
  | 'link'
  | 'image'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'bulletList'
  | 'numberedList'
  | 'taskList'
  | 'blockquote'
  | 'table'
  | 'codeBlock'
  | 'hr'
  | 'inlineMath'
  | 'displayMath'
  | 'mermaid'
  | 'callout'
  | 'tabs'
  | 'accordion'
  | 'steps'
  | 'highlight'
  | 'kbd'
  | 'sup'
  | 'sub';

export interface CustomSyntaxRule {
  id: string;
  name: string;
  pattern: string;
  replacement: string;
  enabled: boolean;
  example: string;
}

export interface DocumentTab {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

export interface AppSettings {
  theme: ThemeMode;
  defaultView: ViewMode;
  splitRatio: number;
  fontStyle: FontStyle;
  textSize: TextSize;
  readingWidth: ReadingWidth;
  lineSpacing: LineSpacing;
  locale: Locale;
  showStats: {
    reading: boolean;
    words: boolean;
    characters: boolean;
  };
  showFormattingToolbar: boolean;
  showLineNumbers: boolean;
  wordWrap: boolean;
  syncScroll: boolean;
  showLastSaved: boolean;
  confirmBeforeClosing: boolean;
  extensions: {
    mdxComponents: boolean;
    callouts: boolean;
    math: boolean;
    mermaid: boolean;
    highlightAndScripts: boolean;
  };
  visibleToolbarActions: ToolbarActionId[];
  customRules: CustomSyntaxRule[];
}

export interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

export interface DocumentStats {
  words: number;
  characters: number;
  lines: number;
  readingMinutes: number;
}

export interface FrontmatterData {
  title?: string;
  description?: string;
  author?: string;
  date?: string;
  tags?: string[];
  raw: Record<string, string | string[]>;
}

export type CalloutType = 'note' | 'info' | 'tip' | 'warning' | 'danger' | 'important' | 'caution';

export type DocumentBlock =
  | { type: 'markdown'; content: string }
  | { type: 'code'; language: string; filename?: string; code: string }
  | { type: 'mermaid'; code: string }
  | { type: 'callout'; calloutType: CalloutType; title?: string; content: string }
  | { type: 'tabs'; items: Array<{ label: string; content: string }> }
  | { type: 'accordion'; title: string; defaultOpen?: boolean; content: string }
  | { type: 'steps'; items: Array<{ title: string; content: string }> }
  | { type: 'cardGroup'; cols?: number; items: Array<{ title: string; href?: string; content: string }> }
  | { type: 'customMdx'; tagName: string; props: Record<string, string>; content: string };

export interface ParsedDocument {
  frontmatter: FrontmatterData | null;
  mdxStatements: string[];
  blocks: DocumentBlock[];
  headings: HeadingItem[];
}
