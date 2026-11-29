import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { Check, Copy } from 'lucide-react';
import type { Translations } from '../lib/i18n';

interface MermaidBlockProps {
  code: string;
  isDark: boolean;
  t: Translations;
}

export function MermaidBlock({ code, isDark, t }: MermaidBlockProps) {
  const uniqueId = useId().replace(/:/g, '');
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isDark ? 'dark' : 'neutral',
          fontFamily: 'Plus Jakarta Sans, sans-serif',
        });

        const renderId = `mermaid-${uniqueId}-${isDark ? 'd' : 'l'}-${Date.now()}`;
        const result = await mermaid.render(renderId, code.trim());
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvg('');
          setError(err instanceof Error ? err.message : 'Diagram tidak dapat dirender');
        }
      }
    }

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [code, isDark, uniqueId]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="my-5 rounded-xl border border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F0EEE8] dark:bg-[#201F1C] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#E4E1D8] dark:border-[#2E2D29] text-xs text-[#69655D] dark:text-[#9B968D]">
        <span className="font-mono font-medium">mermaid</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[#5C5850] dark:text-[#B5B0A6] hover:bg-[#E4E1D8] dark:hover:bg-[#2D2C27] transition-colors cursor-pointer"
          aria-label={t.copy}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? t.copied : t.copy}</span>
        </button>
      </div>
      {error ? (
        <div className="p-4 text-xs text-[#5C5850] dark:text-[#B5B0A6]">
          <p className="font-medium mb-2">
            Diagram Mermaid tidak valid — menampilkan sumber kode:
          </p>
          <pre className="p-3 rounded-lg bg-[#FBFBF9] dark:bg-[#181715] border border-[#E4E1D8] dark:border-[#2E2D29] overflow-x-auto font-mono text-xs">
            <code>{code}</code>
          </pre>
        </div>
      ) : svg ? (
        <div
          className="p-4 sm:p-5 overflow-x-auto flex justify-center bg-[#FBFBF9] dark:bg-[#1C1B18] [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="p-6 text-center text-xs text-[#8A857C]">Memuat diagram...</div>
      )}
    </div>
  );
}
