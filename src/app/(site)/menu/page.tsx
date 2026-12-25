import type { Metadata } from 'next';
import { MenuCatalog } from '@/components/menu/MenuCatalog';

export const metadata: Metadata = {
  title: 'Menu',
  description:
    'Explore AURELIA’s seasonal starters, main courses, desserts, and cellar-curated beverages with sample pricing.',
};

export default function MenuPage() {
  return (
    <>
      <section className="bg-charcoal pb-20 pt-36 text-cream sm:pt-44">
        <div className="container-editorial text-center">
          <p className="eyebrow-light justify-center">Autumn – Winter Menu</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-serif text-5xl font-light leading-[1.08] text-white sm:text-6xl lg:text-7xl">
            Composed From the <em className="italic text-gold-light">Harvest</em>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-cream/75 sm:text-base">
            Each dish reflects peak seasonal produce, coastal line-caught seafood, and classical
            technique. All listed prices are illustrative sample figures.
          </p>
        </div>
      </section>

      <section className="bg-cream py-16 lg:py-24">
        <div className="container-editorial">
          <MenuCatalog />
        </div>
      </section>
    </>
  );
}
