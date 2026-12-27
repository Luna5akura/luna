import { memo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { motion, useInView, useReducedMotionConfig } from 'framer-motion';
import SignalTrace from './SignalTrace';
import SelectionIndicator from './SelectionIndicator';
import { cn } from '@/lib/utils';

interface SidebarProps {
  categories: string[];
  selectedCategory: string | null;
}

export default memo(function Sidebar({ categories, selectedCategory }: SidebarProps) {
  const navigate = useNavigate();
  const panel = useRef<HTMLElement>(null);
  const visible = useInView(panel);
  const reduced = useReducedMotionConfig();
  const [filterText, setFilterText] = useState('');
  const filter = filterText.trim().toLowerCase();
  const visibleCategories = ['All', ...categories].filter(name => name.toLowerCase().includes(filter));

  function selectCategory(category: string) {
    const to = category === 'All' ? '/' : `/?category=${encodeURIComponent(category)}`;
    void navigate(to, { preventScrollReset: true });
  }

  return (
    <aside ref={panel} aria-label="Categories" className="w-full">
      <label className="flex items-center gap-3 border-b border-[var(--line-soft)] px-3 py-3 text-[var(--text-mid)] focus-within:border-cyan-400">
        <Search aria-hidden className="h-4 w-4 shrink-0" />
        <input
          type="text"
          aria-label="Filter categories"
          placeholder="Filter categories"
          value={filterText}
          onChange={e => setFilterText(e.target.value)}
          spellCheck={false}
          className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-[var(--text-high)] placeholder:text-[var(--text-low)] focus:outline-none focus:ring-0 lg:text-sm"
        />
      </label>
      <motion.div
        layoutScroll
        className="mt-3 flex gap-1 overflow-x-auto lg:max-h-[calc(100svh-9rem)] lg:flex-col lg:overflow-y-auto lg:[scrollbar-color:var(--line-cyan)_transparent] lg:[scrollbar-width:thin]"
      >
        {visibleCategories.length === 0 && (
          <p className="px-3 py-4 text-sm text-[var(--text-mid)]">No matching categories</p>
        )}
        {visibleCategories.map(category => {
          const active = category === (selectedCategory || 'All');
          return (
            <motion.button
              key={category}
              type="button"
              aria-pressed={active}
              layout={reduced ? false : 'position'}
              layoutDependency={filter}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={() => selectCategory(category)}
              className={cn(
                'category-item relative flex min-h-11 shrink-0 items-center justify-between gap-2 whitespace-nowrap px-3 text-left text-xs font-bold uppercase tracking-wider transition-colors focus-visible:-outline-offset-2 lg:min-h-10 lg:whitespace-normal lg:text-sm lg:[overflow-wrap:anywhere]',
                active
                  ? 'text-[var(--accent-cyan)]'
                  : 'text-[var(--text-mid)] hover:bg-cyan-400/[0.04] hover:text-cyan-100'
              )}
            >
              {active && (
                <SelectionIndicator
                  id="archive-category"
                  className="inset-0 border-b-2 border-[var(--accent-cyan)] bg-cyan-400/[0.07] lg:border-b-0 lg:border-l-2"
                />
              )}
              <span className="category-caption">{category}</span>
              {active && visible && !reduced && (
                <SignalTrace className="hidden w-11 shrink-0 text-cyan-300/80 lg:block" />
              )}
            </motion.button>
          );
        })}
      </motion.div>
    </aside>
  );
});
