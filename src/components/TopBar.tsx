import type { ActiveView } from '../types/contract';
import { Printer } from 'lucide-react';

interface TopBarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  onPrint: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveView; label: string }> = [
  { id: 'koncept', label: 'Koncept a posudok' },
  { id: 'zmluva', label: 'Návrh zmluvy' },
  { id: 'prilohy', label: 'Prílohy a e-mail' },
  { id: 'kalkulacka', label: 'Kalkulačka notára' },
];

export function TopBar({ activeView, onSelectView, onPrint }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#DFD9CE] bg-[#FBF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('koncept')}
          className="font-display cursor-pointer whitespace-nowrap shrink-0 text-2xl font-semibold tracking-tight text-[#1C1917] transition-colors hover:text-[#1E3A5F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
        >
          AkvizíciaLex
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Hlavná navigácia"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1.5 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F] ${
                  isActive
                    ? 'text-[#1E3A5F]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#1E3A5F]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#1E3A5F] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#152B48] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Tlačiť / PDF</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Mobilná navigácia"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#DFD9CE] px-4 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`whitespace-nowrap shrink-0 border-b-2 pb-1 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'border-[#1E3A5F] text-[#1E3A5F]'
                  : 'border-transparent text-[#57534E]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
