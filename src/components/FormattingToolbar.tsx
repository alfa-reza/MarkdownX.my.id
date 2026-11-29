import { useEffect, useRef, useState } from 'react';
import {
  Bold,
  ChevronDown,
  Code,
  Columns2,
  FileCode2,
  GitBranch,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Image,
  Italic,
  Keyboard,
  LayoutList,
  Link,
  List,
  ListChecks,
  ListOrdered,
  MessageSquareText,
  Minus,
  MoreHorizontal,
  Quote,
  Redo2,
  Sigma,
  SquareFunction,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  Undo2,
} from 'lucide-react';
import type { ToolbarActionId } from '../types/app';
import type { Translations } from '../lib/i18n';

export interface ToolbarActionDef {
  id: ToolbarActionId;
  group: 'history' | 'text' | 'headings' | 'blocks' | 'rich' | 'mdx';
  icon: typeof Bold;
}

export const ALL_TOOLBAR_ACTIONS: ToolbarActionDef[] = [
  { id: 'undo', group: 'history', icon: Undo2 },
  { id: 'redo', group: 'history', icon: Redo2 },
  { id: 'h1', group: 'headings', icon: Heading1 },
  { id: 'h2', group: 'headings', icon: Heading2 },
  { id: 'h3', group: 'headings', icon: Heading3 },
  { id: 'bold', group: 'text', icon: Bold },
  { id: 'italic', group: 'text', icon: Italic },
  { id: 'strikethrough', group: 'text', icon: Strikethrough },
  { id: 'inlineCode', group: 'text', icon: Code },
  { id: 'link', group: 'text', icon: Link },
  { id: 'image', group: 'text', icon: Image },
  { id: 'bulletList', group: 'blocks', icon: List },
  { id: 'numberedList', group: 'blocks', icon: ListOrdered },
  { id: 'taskList', group: 'blocks', icon: ListChecks },
  { id: 'blockquote', group: 'blocks', icon: Quote },
  { id: 'table', group: 'blocks', icon: Table },
  { id: 'codeBlock', group: 'blocks', icon: FileCode2 },
  { id: 'hr', group: 'blocks', icon: Minus },
  { id: 'inlineMath', group: 'rich', icon: Sigma },
  { id: 'displayMath', group: 'rich', icon: SquareFunction },
  { id: 'mermaid', group: 'rich', icon: GitBranch },
  { id: 'callout', group: 'mdx', icon: MessageSquareText },
  { id: 'tabs', group: 'mdx', icon: Columns2 },
  { id: 'accordion', group: 'mdx', icon: ChevronDown },
  { id: 'steps', group: 'mdx', icon: LayoutList },
  { id: 'highlight', group: 'mdx', icon: Highlighter },
  { id: 'kbd', group: 'mdx', icon: Keyboard },
  { id: 'sup', group: 'mdx', icon: Superscript },
  { id: 'sub', group: 'mdx', icon: Subscript },
];

interface FormattingToolbarProps {
  visibleActions: ToolbarActionId[];
  onAction: (action: ToolbarActionId) => void;
  canUndo: boolean;
  canRedo: boolean;
  t: Translations;
}

export function FormattingToolbar({
  visibleActions,
  onAction,
  canUndo,
  canRedo,
  t,
}: FormattingToolbarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moreOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [moreOpen]);

  const visibleSet = new Set(visibleActions);
  const directItems = ALL_TOOLBAR_ACTIONS.filter((a) => visibleSet.has(a.id));
  const overflowItems = ALL_TOOLBAR_ACTIONS.filter((a) => !visibleSet.has(a.id));

  let prevGroup: string | null = null;

  return (
    <div className="flex items-center justify-between gap-1 px-2.5 py-1.5 border-b border-[#E4E1D8] dark:border-[#2E2D29] bg-[#F2F0EA] dark:bg-[#1E1D1A] no-print shrink-0">
      <div className="flex items-center gap-0.5 overflow-x-auto mdx-scroll min-w-0 py-0.5">
        {directItems.map((action) => {
          const Icon = action.icon;
          const showDivider = prevGroup !== null && prevGroup !== action.group;
          prevGroup = action.group;
          const isDisabled =
            (action.id === 'undo' && !canUndo) || (action.id === 'redo' && !canRedo);
          const label = t.toolbarLabels[action.id];

          return (
            <div key={action.id} className="inline-flex items-center shrink-0">
              {showDivider && (
                <span
                  aria-hidden="true"
                  className="w-px h-4 bg-[#DEDAD0] dark:bg-[#32302B] mx-1"
                />
              )}
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => onAction(action.id)}
                title={label}
                aria-label={label}
                className="w-9 h-9 md:w-7 md:h-7 rounded-md inline-flex items-center justify-center text-[#5C5850] dark:text-[#A09B91] hover:bg-[#E5E2D9] dark:hover:bg-[#2C2B26] hover:text-[#1E1D1B] dark:hover:text-[#F4F2EC] disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <Icon className="w-4 h-4 md:w-3.5 md:h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {overflowItems.length > 0 && (
        <div ref={moreRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-label={t.more}
            aria-expanded={moreOpen}
            title={t.more}
            className="w-9 h-9 md:w-7 md:h-7 rounded-md inline-flex items-center justify-center text-[#5C5850] dark:text-[#A09B91] hover:bg-[#E5E2D9] dark:hover:bg-[#2C2B26] transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {moreOpen && (
            <div className="absolute right-0 top-full mt-1.5 z-30 w-48 max-h-64 overflow-y-auto mdx-scroll rounded-xl border border-[#E4E1D8] dark:border-[#32302B] bg-[#FBFBF9] dark:bg-[#23221E] shadow-lg p-1.5">
              {overflowItems.map((action) => {
                const Icon = action.icon;
                const label = t.toolbarLabels[action.id];
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => {
                      onAction(action.id);
                      setMoreOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-[#2F2D29] dark:text-[#DDD9D0] hover:bg-[#EFECE4] dark:hover:bg-[#2F2E29] transition-colors cursor-pointer text-left"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#767168] dark:text-[#918C82] shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
