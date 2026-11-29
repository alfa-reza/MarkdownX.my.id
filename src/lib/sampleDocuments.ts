export const SAMPLE_MDX_CONTENT = `---
title: Selamat Datang di MarkdownX.my.id
description: Pembaca online Markdown dan MDX yang ringan, nyaman dibaca di ponsel maupun desktop, tanpa backend.
author: MarkdownX.my.id
date: 2026-11-29
tags: [Markdown, MDX, Sintaks Kustom]
---

import { Callout, Tabs, TabItem } from '@markdownx/components'

Semua file yang Anda unggah atau tulis di sini **diproses sepenuhnya di browser Anda**—tidak ada file yang dikirim ke server.

:::tip[Cara Cepat Mulai]
Unggah file \`.md\` atau \`.mdx\` lewat tombol **Unggah File**, atau langsung seret file ke area layar. Tekan <kbd>Alt</kbd> + <kbd>Z</kbd> untuk mengaktifkan bungkus baris di editor.
:::

## Format Standar & Keterbacaan

MarkdownX.my.id mendukung GitHub Flavored Markdown lengkap: teks **tebal**, *miring*, ~~coret~~, ==sorotan teks==, pangkat atas H^2^O, indeks bawah CO~2~, serta kode sebaris seperti \`npm run build\`.

- [x] Mendukung unggah dan seret file \`.md\` / \`.mdx\`
- [x] Nyaman dibaca di layar ponsel tanpa perlu geser kiri-kanan
- [x] Mendukung sintaks kustom dan komponen MDX populer
- [ ] Coba tambahkan aturan sintaks kustom Anda di menu **Pengaturan**

| Fitur | Dukungan | Catatan |
| :--- | :--- | :--- |
| Frontmatter YAML | Aktif | Tampil rapi sebagai kepala dokumen |
| Tabel & Task List | Aktif | Otomatis responsif pada layar kecil |
| Rumus KaTeX | Aktif | Mendukung rumus sebaris dan blok |
| Diagram Mermaid | Aktif | Dirender langsung menjadi SVG |

## Komponen MDX Interaktif

Anda dapat membuka file dokumentasi MDX yang menggunakan komponen seperti \`<Tabs>\`, \`<Accordion>\`, \`<Callout>\`, maupun \`<Steps>\`:

<Tabs>
  <TabItem label="Unggah File">
    Klik **Unggah File** di bilah atas atau seret file \`.md\` / \`.mdx\` dari folder lokal Anda. File akan langsung terbuka di tab baru tanpa perlu koneksi server.
  </TabItem>
  <TabItem label="Sintaks Kustom">
    Buka **Pengaturan → Sintaks Kustom** untuk menambahkan pola Regex sendiri, misalnya mengubah \`[[Topik]]\` menjadi tautan atau sorotan khusus.
  </TabItem>
  <TabItem label="Ekspor">
    Salin hasil Markdown/HTML, unduh kembali sebagai \`.md\`, \`.mdx\`, \`.html\`, atau cetak bersih ke PDF.
  </TabItem>
</Tabs>

<Accordion title="Bagaimana dengan file MDX yang punya komponen sendiri?">
Komponen kustom yang tidak terdaftar tetap ditampilkan secara rapi beserta nama komponen, properti, dan isi Markdown di dalamnya—sehingga dokumen tetap terbaca dan tidak rusak.
</Accordion>

## Kode, Rumus & Diagram

Blok kode mendukung pewarnaan sintaks dan tombol salin cepat:

\`\`\`ts title="reader.ts"
export function formatReadTime(words: number): string {
  const minutes = Math.max(1, Math.ceil(words / 200));
  return \`\${minutes} menit baca\`;
}
\`\`\`

Rumus matematika sebaris seperti $E = mc^2$ maupun blok persamaan:

$$
\\int_{0}^{\\infty} e^{-x^2} \\, dx = \\frac{\\sqrt{\\pi}}{2}
$$

Diagram alur menggunakan blok kode \`mermaid\`:

\`\`\`mermaid
flowchart LR
  A[File .md / .mdx] --> B[Parser Lokal]
  B --> C[Pratinjau Rapi]
  B --> D[Daftar Isi]
\`\`\`

> [!NOTE]
> Kutipan peringatan bergaya GitHub seperti \`> [!NOTE]\` atau \`> [!WARNING]\` juga dikenali secara otomatis.

<Steps>
  <Step title="Buka atau Tempel Dokumen">
    Tempel teks Markdown/MDX di panel editor atau unggah langsung dari perangkat.
  </Step>
  <Step title="Sesuaikan Kenyamanan Baca">
    Pilih mode **Terang / Gelap**, gaya huruf **Sans / Serif**, serta ukuran teks di **Pengaturan**.
  </Step>
  <Step title="Bagikan atau Cetak">
    Gunakan tombol **Ekspor** untuk mengunduh HTML mandiri atau mencetak dokumen ke PDF.
  </Step>
</Steps>
`;

export const SAMPLE_EN_CONTENT = `---
title: Welcome to MarkdownX.my.id
description: Lightweight, mobile-friendly online Markdown & MDX reader with custom syntax support — 100% client-side.
author: MarkdownX.my.id
date: 2026-11-29
tags: [Markdown, MDX, Custom Syntax]
---

import { Callout, Tabs, TabItem } from '@markdownx/components'

Everything you upload or edit here **stays entirely in your browser**—no backend, no uploads to external servers.

:::tip[Quick Start]
Upload any \`.md\` or \`.mdx\` file via **Upload File**, or drag and drop it directly onto the page. Press <kbd>Alt</kbd> + <kbd>Z</kbd> to toggle word wrap.
:::

## Readable Markdown & MDX

Supports full GFM tables, task lists, ==highlighted text==, superscript 2^10^, subscript H~2~O, KaTeX math ($E = mc^2$), syntax highlighting, Mermaid diagrams, and MDX components.

<Tabs>
  <TabItem label="MDX Components">
    Render \`<Callout>\`, \`<Tabs>\`, \`<Accordion>\`, \`<Steps>\`, and \`<CardGroup>\` interactively right in the preview.
  </TabItem>
  <TabItem label="Custom Rules">
    Open **Settings → Custom Syntax** to toggle built-in extensions or register your own regex syntax replacements.
  </TabItem>
</Tabs>

\`\`\`mermaid
flowchart LR
  A[.md / .mdx File] --> B[Local Parser]
  B --> C[Clean Reader]
\`\`\`
`;
