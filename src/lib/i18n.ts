import type { Locale, ToolbarActionId } from '../types/app';

export interface Translations {
  // Navigation & Views
  uploadFile: string;
  newDoc: string;
  editor: string;
  split: string;
  preview: string;
  outline: string;
  settings: string;
  files: string;
  more: string;
  close: string;
  cancel: string;
  confirm: string;
  menu: string;
  search: string;
  searchPlaceholder: string;
  noMatches: string;
  focusMode: string;
  exitFocusMode: string;
  formatBar: string;
  rename: string;
  // Actions
  exportLabel: string;
  exportMd: string;
  exportMdx: string;
  exportHtml: string;
  printPdf: string;
  copyMd: string;
  copyHtml: string;
  copied: string;
  copy: string;
  wrap: string;
  syncScroll: string;
  loadSample: string;
  clearDoc: string;
  resetDefaults: string;
  // Editor & Preview States
  editorPlaceholder: string;
  emptyPreviewTitle: string;
  emptyPreviewDesc: string;
  dropHint: string;
  lastSavedAt: string;
  noHeadings: string;
  mdxImportsHidden: string;
  mdxImportsShow: string;
  mdxImportsHide: string;
  // Stats
  minRead: string;
  words: string;
  characters: string;
  // Confirm dialogs
  closeTabTitle: string;
  closeTabMessage: string;
  closeTabAction: string;
  clearDocTitle: string;
  clearDocMessage: string;
  // Settings Sections
  settingsReading: string;
  settingsEditor: string;
  settingsCustomSyntax: string;
  settingsExport: string;
  // Settings Labels
  appearance: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  defaultView: string;
  splitRatio: string;
  readingStyle: string;
  fontSans: string;
  fontSerif: string;
  textSize: string;
  readingWidth: string;
  widthNarrow: string;
  widthNormal: string;
  widthWide: string;
  lineSpacing: string;
  spacingCompact: string;
  spacingComfortable: string;
  spacingRelaxed: string;
  languageLabel: string;
  docStats: string;
  statReading: string;
  statWords: string;
  statChars: string;
  formattingShortcuts: string;
  lineNumbers: string;
  wordWrapLabel: string;
  syncScrollLabel: string;
  lastSavedToggle: string;
  confirmCloseToggle: string;
  // Custom syntax settings
  builtInSyntaxTitle: string;
  extMdx: string;
  extMdxDesc: string;
  extCallouts: string;
  extCalloutsDesc: string;
  extMath: string;
  extMathDesc: string;
  extMermaid: string;
  extMermaidDesc: string;
  extHighlight: string;
  extHighlightDesc: string;
  customRulesTitle: string;
  customRulesDesc: string;
  ruleNamePlaceholder: string;
  rulePatternPlaceholder: string;
  ruleReplacementPlaceholder: string;
  addRule: string;
  invalidRegex: string;
  deleteRule: string;
  toolbarLabels: Record<ToolbarActionId, string>;
}

export const DICTIONARY: Record<Locale, Translations> = {
  id: {
    uploadFile: 'Unggah',
    newDoc: 'Baru',
    editor: 'Edit',
    split: 'Bagi',
    preview: 'Baca',
    outline: 'Daftar Isi',
    settings: 'Pengaturan',
    files: 'Dokumen',
    more: 'Lainnya',
    close: 'Tutup',
    cancel: 'Batal',
    confirm: 'Lanjutkan',
    menu: 'Panel Dokumen',
    search: 'Cari',
    searchPlaceholder: 'Cari teks di dokumen...',
    noMatches: 'Tidak ditemukan',
    focusMode: 'Mode Fokus',
    exitFocusMode: 'Keluar Fokus',
    formatBar: 'Format',
    rename: 'Ubah nama',
    exportLabel: 'Ekspor',
    exportMd: 'Unduh .md',
    exportMdx: 'Unduh .mdx',
    exportHtml: 'Unduh .html',
    printPdf: 'Cetak / PDF',
    copyMd: 'Salin Markdown',
    copyHtml: 'Salin HTML',
    copied: 'Tersalin',
    copy: 'Salin',
    wrap: 'Bungkus',
    syncScroll: 'Sinkron',
    loadSample: 'Muat Contoh',
    clearDoc: 'Kosongkan Dokumen',
    resetDefaults: 'Kembalikan bawaan',
    editorPlaceholder: 'Tulis atau tempel Markdown / MDX di sini, atau seret file .md / .mdx ke layar...',
    emptyPreviewTitle: 'Belum ada isi dokumen',
    emptyPreviewDesc: 'Unggah file .md atau .mdx dari perangkat Anda, seret langsung ke sini, atau mulai menulis.',
    dropHint: 'Lepaskan file .md atau .mdx untuk membuka',
    lastSavedAt: 'Tersimpan lokal',
    noHeadings: 'Belum ada judul pada dokumen ini.',
    mdxImportsHidden: 'baris import/export MDX disembunyikan',
    mdxImportsShow: 'Lihat',
    mdxImportsHide: 'Sembunyikan',
    minRead: 'mnt baca',
    words: 'kata',
    characters: 'karakter',
    closeTabTitle: 'Hapus dokumen ini?',
    closeTabMessage: 'Dokumen masih memiliki isi dan akan dihapus dari daftar lokal browser Anda.',
    closeTabAction: 'Hapus',
    clearDocTitle: 'Kosongkan isi dokumen?',
    clearDocMessage: 'Seluruh teks pada dokumen aktif akan dihapus.',
    settingsReading: 'Kenyamanan Baca',
    settingsEditor: 'Editor & Umum',
    settingsCustomSyntax: 'Sintaks Kustom',
    settingsExport: 'Ekspor & Salin',
    appearance: 'Tema warna',
    themeSystem: 'Sistem',
    themeLight: 'Terang',
    themeDark: 'Gelap',
    defaultView: 'Mode tampilan awal',
    splitRatio: 'Rasio Editor : Baca',
    readingStyle: 'Jenis huruf',
    fontSans: 'Sans',
    fontSerif: 'Serif',
    textSize: 'Ukuran huruf',
    readingWidth: 'Lebar halaman baca',
    widthNarrow: 'Sempit',
    widthNormal: 'Sedang',
    widthWide: 'Lebar',
    lineSpacing: 'Jarak antar baris',
    spacingCompact: 'Rapat',
    spacingComfortable: 'Nyaman',
    spacingRelaxed: 'Lega',
    languageLabel: 'Bahasa',
    docStats: 'Statistik di atas dokumen',
    statReading: 'Waktu baca',
    statWords: 'Kata',
    statChars: 'Karakter',
    formattingShortcuts: 'Tampilkan bilah format di editor',
    lineNumbers: 'Nomor baris (layar lebar)',
    wordWrapLabel: 'Bungkus baris otomatis (Alt+Z)',
    syncScrollLabel: 'Sinkron gulir saat mode Bagi',
    lastSavedToggle: 'Info waktu tersimpan',
    confirmCloseToggle: 'Konfirmasi sebelum hapus dokumen',
    builtInSyntaxTitle: 'Ekstensi sintaks bawaan',
    extMdx: 'Komponen MDX',
    extMdxDesc: '<Callout>, <Tabs>, <Accordion>, <Steps>, <CardGroup>, dan fallback komponen kustom.',
    extCallouts: 'Blok Catatan (Callout)',
    extCalloutsDesc: ':::note, :::tip, :::warning, :::danger, dan GitHub > [!NOTE].',
    extMath: 'Rumus Matematika (KaTeX)',
    extMathDesc: 'Rumus sebaris $...$ dan blok $$...$$.',
    extMermaid: 'Diagram Mermaid',
    extMermaidDesc: 'Render blok kode ```mermaid secara lokal.',
    extHighlight: 'Sorotan, Pangkat & Kbd',
    extHighlightDesc: '==sorotan==, ^pangkat^, ~indeks~, dan <kbd>Tombol</kbd>.',
    customRulesTitle: 'Aturan sintaks kustom (Regex)',
    customRulesDesc: 'Ubah pola teks tertentu secara otomatis saat dibaca (tersimpan lokal di browser).',
    ruleNamePlaceholder: 'Nama aturan (mis. Wiki Link)',
    rulePatternPlaceholder: 'Pola Regex (mis. \\[\\[([^\\]]+)\\]\\])',
    ruleReplacementPlaceholder: 'Hasil (mis. **$1**)',
    addRule: 'Tambah Aturan',
    invalidRegex: 'Pola Regex tidak valid.',
    deleteRule: 'Hapus aturan',
    toolbarLabels: {
      undo: 'Urungkan',
      redo: 'Ulangi',
      bold: 'Tebal',
      italic: 'Miring',
      strikethrough: 'Coret',
      inlineCode: 'Kode',
      link: 'Tautan',
      image: 'Gambar',
      h1: 'Judul 1',
      h2: 'Judul 2',
      h3: 'Judul 3',
      bulletList: 'Poin',
      numberedList: 'Nomor',
      taskList: 'Tugas',
      blockquote: 'Kutipan',
      table: 'Tabel',
      codeBlock: 'Blok kode',
      hr: 'Garis',
      inlineMath: 'Rumus',
      displayMath: 'Rumus blok',
      mermaid: 'Mermaid',
      callout: 'Callout',
      tabs: 'MDX Tabs',
      accordion: 'Accordion',
      steps: 'Steps',
      highlight: 'Sorotan',
      kbd: 'Kbd',
      sup: 'Pangkat',
      sub: 'Indeks',
    },
  },
  en: {
    uploadFile: 'Upload',
    newDoc: 'New',
    editor: 'Edit',
    split: 'Split',
    preview: 'Read',
    outline: 'Outline',
    settings: 'Preferences',
    files: 'Documents',
    more: 'More',
    close: 'Close',
    cancel: 'Cancel',
    confirm: 'Confirm',
    menu: 'Documents & Outline',
    search: 'Find',
    searchPlaceholder: 'Find in document...',
    noMatches: 'No matches',
    focusMode: 'Focus Mode',
    exitFocusMode: 'Exit Focus',
    formatBar: 'Format',
    rename: 'Rename',
    exportLabel: 'Export',
    exportMd: 'Download .md',
    exportMdx: 'Download .mdx',
    exportHtml: 'Download .html',
    printPdf: 'Print / PDF',
    copyMd: 'Copy Markdown',
    copyHtml: 'Copy HTML',
    copied: 'Copied',
    copy: 'Copy',
    wrap: 'Wrap',
    syncScroll: 'Sync',
    loadSample: 'Load Sample',
    clearDoc: 'Clear Document',
    resetDefaults: 'Reset defaults',
    editorPlaceholder: 'Write or paste Markdown / MDX here, or drop a .md / .mdx file...',
    emptyPreviewTitle: 'Empty document',
    emptyPreviewDesc: 'Upload a .md or .mdx file from your device, drop it here, or start writing.',
    dropHint: 'Drop .md or .mdx file to open',
    lastSavedAt: 'Saved locally',
    noHeadings: 'No headings in this document yet.',
    mdxImportsHidden: 'MDX import/export lines hidden',
    mdxImportsShow: 'Inspect',
    mdxImportsHide: 'Hide',
    minRead: 'min read',
    words: 'words',
    characters: 'chars',
    closeTabTitle: 'Remove this document?',
    closeTabMessage: 'This document has content and will be removed from local browser storage.',
    closeTabAction: 'Remove',
    clearDocTitle: 'Clear document?',
    clearDocMessage: 'All text in the current document will be cleared.',
    settingsReading: 'Reading Comfort',
    settingsEditor: 'Editor & General',
    settingsCustomSyntax: 'Custom Syntax',
    settingsExport: 'Export & Copy',
    appearance: 'Color theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    defaultView: 'Default desktop mode',
    splitRatio: 'Editor : Reader ratio',
    readingStyle: 'Typeface',
    fontSans: 'Sans',
    fontSerif: 'Serif',
    textSize: 'Font size',
    readingWidth: 'Reading width',
    widthNarrow: 'Narrow',
    widthNormal: 'Medium',
    widthWide: 'Wide',
    lineSpacing: 'Line spacing',
    spacingCompact: 'Compact',
    spacingComfortable: 'Comfortable',
    spacingRelaxed: 'Relaxed',
    languageLabel: 'Language',
    docStats: 'Stats above document',
    statReading: 'Read time',
    statWords: 'Words',
    statChars: 'Characters',
    formattingShortcuts: 'Show editor formatting bar',
    lineNumbers: 'Line numbers (wide screens)',
    wordWrapLabel: 'Word wrap (Alt+Z)',
    syncScrollLabel: 'Sync scroll in Split view',
    lastSavedToggle: 'Show local save timestamp',
    confirmCloseToggle: 'Confirm before removing document',
    builtInSyntaxTitle: 'Built-in syntax extensions',
    extMdx: 'MDX Components',
    extMdxDesc: '<Callout>, <Tabs>, <Accordion>, <Steps>, <CardGroup>, and custom JSX fallback.',
    extCallouts: 'Callout Containers',
    extCalloutsDesc: ':::note, :::tip, :::warning, :::danger, and GitHub > [!NOTE].',
    extMath: 'Math (KaTeX)',
    extMathDesc: 'Inline $...$ and display $$...$$ equations.',
    extMermaid: 'Mermaid Diagrams',
    extMermaidDesc: 'Render ```mermaid fences locally.',
    extHighlight: 'Highlight, Scripts & Kbd',
    extHighlightDesc: '==highlight==, ^sup^, ~sub~, and <kbd>Key</kbd>.',
    customRulesTitle: 'Custom syntax rules (Regex)',
    customRulesDesc: 'Transform custom patterns automatically during preview (stored locally).',
    ruleNamePlaceholder: 'Rule name (e.g. Wiki Link)',
    rulePatternPlaceholder: 'Regex pattern (e.g. \\[\\[([^\\]]+)\\]\\])',
    ruleReplacementPlaceholder: 'Output (e.g. **$1**)',
    addRule: 'Add Rule',
    invalidRegex: 'Invalid regular expression.',
    deleteRule: 'Delete rule',
    toolbarLabels: {
      undo: 'Undo',
      redo: 'Redo',
      bold: 'Bold',
      italic: 'Italic',
      strikethrough: 'Strike',
      inlineCode: 'Code',
      link: 'Link',
      image: 'Image',
      h1: 'H1',
      h2: 'H2',
      h3: 'H3',
      bulletList: 'List',
      numberedList: 'Numbered',
      taskList: 'Tasks',
      blockquote: 'Quote',
      table: 'Table',
      codeBlock: 'Code block',
      hr: 'Divider',
      inlineMath: 'Math',
      displayMath: 'Block math',
      mermaid: 'Mermaid',
      callout: 'Callout',
      tabs: 'MDX Tabs',
      accordion: 'Accordion',
      steps: 'Steps',
      highlight: 'Highlight',
      kbd: 'Kbd',
      sup: 'Sup',
      sub: 'Sub',
    },
  },
};
