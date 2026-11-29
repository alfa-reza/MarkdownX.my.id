import { useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import type { Translations } from '../lib/i18n';

interface FindBarProps {
  query: string;
  matchCount: number;
  currentIndex: number;
  onQueryChange: (q: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
  t: Translations;
}

export function FindBar({
  query,
  matchCount,
  currentIndex,
  onQueryChange,
  onNext,
  onPrev,
  onClose,
  t,
}: FindBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <div
      role="search"
      aria-label={t.search}
      className="fixed md:relative top-12 md:top-0 left-0 right-0 z-20 flex items-center gap-2 px-3 sm:px-4 h-11 border-b border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F2F0EA] dark:bg-[#201F1C] no-print"
    >
      <Search className="w-3.5 h-3.5 text-[#767168] dark:text-[#918C82] shrink-0" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (e.shiftKey) onPrev();
            else onNext();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            onClose();
          }
        }}
        placeholder={t.searchPlaceholder}
        className="flex-1 min-w-0 bg-transparent text-base md:text-xs text-[#1E1D1B] dark:text-[#E6E3DC] placeholder:text-[#8A857C] focus:outline-none"
      />

      {query.trim().length > 0 && (
        <span className="text-[11px] font-mono tabular-nums text-[#69655D] dark:text-[#9B968D] shrink-0">
          {matchCount === 0 ? t.noMatches : `${currentIndex + 1} / ${matchCount}`}
        </span>
      )}

      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={onPrev}
          disabled={matchCount === 0}
          aria-label="Sebelumnya"
          className="w-8 h-8 md:w-7 md:h-7 rounded-md inline-flex items-center justify-center text-[#5C5850] dark:text-[#A09B91] hover:bg-[#E4E1D8] dark:hover:bg-[#2E2D29] disabled:opacity-35 cursor-pointer"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={matchCount === 0}
          aria-label="Berikutnya"
          className="w-8 h-8 md:w-7 md:h-7 rounded-md inline-flex items-center justify-center text-[#5C5850] dark:text-[#A09B91] hover:bg-[#E4E1D8] dark:hover:bg-[#2E2D29] disabled:opacity-35 cursor-pointer"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="w-8 h-8 md:w-7 md:h-7 rounded-md inline-flex items-center justify-center text-[#5C5850] dark:text-[#A09B91] hover:bg-[#E4E1D8] dark:hover:bg-[#2E2D29] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
