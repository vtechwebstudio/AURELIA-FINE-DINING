'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { MENU_CATEGORIES, MENU_ITEMS } from '@/lib/data/restaurant';
import type { MenuCategory } from '@/types/database';
import { cn, formatCurrency } from '@/lib/utils';

export function MenuCatalog() {
  const [activeCategory, setActiveCategory] = useState<'All' | MenuCategory>('All');

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const groupedCategories = useMemo(() => {
    if (activeCategory !== 'All') {
      return [{ category: activeCategory, items: filteredItems }];
    }
    const order: MenuCategory[] = ['Starters', 'Main Courses', 'Desserts', 'Beverages'];
    return order
      .map((category) => ({
        category,
        items: MENU_ITEMS.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeCategory, filteredItems]);

  return (
    <div>
      {/* Accessible Category Filter Tabs */}
      <div className="sticky top-[73px] z-30 -mx-6 border-y border-charcoal/10 bg-cream/95 px-6 py-4 backdrop-blur-md sm:-mx-10 sm:px-10 lg:static lg:mx-0 lg:border-x-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <div
          role="tablist"
          aria-label="Menu categories"
          className="flex items-center gap-2 overflow-x-auto pb-1 lg:justify-center lg:gap-3 lg:pb-0"
        >
          {MENU_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            const count =
              category === 'All'
                ? MENU_ITEMS.length
                : MENU_ITEMS.filter((item) => item.category === category).length;

            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'shrink-0 border px-5 py-2.5 text-[0.7rem] font-medium uppercase tracking-[0.2em] transition-all duration-300',
                  isSelected
                    ? 'border-charcoal bg-charcoal text-gold'
                    : 'border-charcoal/20 bg-white/70 text-charcoal/80 hover:border-gold hover:text-charcoal',
                )}
              >
                {category}
                <span
                  className={cn(
                    'ml-2 text-[0.65rem]',
                    isSelected ? 'text-cream/70' : 'text-charcoal/45',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Sections */}
      <div className="mt-14 space-y-20" role="tabpanel" aria-live="polite">
        {groupedCategories.map(({ category, items }) => (
          <section key={category} aria-labelledby={`menu-cat-${category}`}>
            <div className="mb-10 flex items-end justify-between border-b border-charcoal/15 pb-4">
              <div>
                <p className="text-[0.68rem] uppercase tracking-[0.26em] text-gold-dark">
                  Autumn – Winter Selection
                </p>
                <h2
                  id={`menu-cat-${category}`}
                  className="mt-1 font-serif text-4xl font-light text-charcoal sm:text-5xl"
                >
                  {category}
                </h2>
              </div>
              <span className="hidden text-xs uppercase tracking-[0.2em] text-charcoal/50 sm:inline">
                {items.length} {items.length === 1 ? 'Course' : 'Courses'}
              </span>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col border border-charcoal/10 bg-white transition-all duration-500 ease-luxury hover:-translate-y-1 hover:border-gold/50 hover:shadow-editorial"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
                    />
                    {item.featured && (
                      <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 border border-gold/50 bg-charcoal/85 px-3 py-1 text-[0.62rem] uppercase tracking-[0.18em] text-gold backdrop-blur-sm">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Signature
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-serif text-2xl font-normal leading-snug text-charcoal">
                        {item.name}
                      </h3>
                      <span className="shrink-0 font-serif text-xl font-medium text-gold-dark">
                        {formatCurrency(item.price)}
                      </span>
                    </div>

                    <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/70">
                      {item.description}
                    </p>

                    {item.pairingNote && (
                      <p className="mt-4 border-l border-gold/60 pl-3 text-xs italic text-charcoal/65">
                        {item.pairingNote}
                      </p>
                    )}

                    {item.dietaryTags && item.dietaryTags.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2 border-t border-charcoal/10 pt-4">
                        {item.dietaryTags.map((tag) => (
                          <span
                            key={tag}
                            className="border border-charcoal/15 bg-cream/70 px-2.5 py-0.5 text-[0.64rem] font-medium uppercase tracking-[0.14em] text-charcoal/70"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Tasting note footer */}
      <div className="mt-20 border border-gold/35 bg-charcoal p-8 text-center text-cream sm:p-12">
        <p className="eyebrow-light">Dietary Notes &amp; Sample Pricing</p>
        <h3 className="mt-3 font-serif text-3xl font-light text-white sm:text-4xl">
          Seven-Course Seasonal Tasting Menu
        </h3>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream/70">
          Prices shown above are illustrative sample prices in USD for portfolio demonstration.
          Please share any allergies or dietary preferences when requesting your table so our kitchen
          may prepare thoughtful alternatives.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/reservations" className="btn-primary">
            Reserve a Table
          </Link>
          <Link href="/contact" className="btn-outline-light">
            Inquire About Private Dining
          </Link>
        </div>
      </div>
    </div>
  );
}
