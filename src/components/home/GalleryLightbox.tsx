'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { X, Expand } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
  span?: string;
}

export function GalleryLightbox({ images }: { images: GalleryItem[] }) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selected && !dialog.open) {
      dialog.showModal();
    } else if (!selected && dialog.open) {
      dialog.close();
    }
  }, [selected]);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:auto-rows-[240px]">
        {images.map((item) => (
          <button
            key={item.src + item.caption}
            type="button"
            onClick={() => setSelected(item)}
            aria-label={`View photograph: ${item.caption}`}
            className={cn(
              'group relative aspect-[4/3] w-full overflow-hidden bg-charcoal text-left focus-visible:ring-2 focus-visible:ring-gold md:aspect-auto',
              item.span,
            )}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-luxury group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/10 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
              <span className="font-serif text-lg text-cream sm:text-xl">
                {item.caption}
              </span>
              <span className="flex h-8 w-8 items-center justify-center border border-gold/50 bg-charcoal/50 text-gold opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="aurelia-dialog max-w-4xl"
        aria-label={selected?.caption ?? 'Gallery preview'}
        onCancel={(event) => {
          event.preventDefault();
          setSelected(null);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setSelected(null);
          }
        }}
      >
        {selected && (
          <div className="relative bg-charcoal p-2 shadow-editorial sm:p-4">
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close photograph preview"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center border border-gold/50 bg-charcoal/85 text-cream transition-colors hover:bg-gold hover:text-charcoal"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-charcoal-soft sm:aspect-[16/10]">
              <Image
                src={selected.src}
                alt={selected.alt}
                fill
                sizes="(max-width: 1024px) 95vw, 880px"
                className="object-cover"
              />
            </div>
            <div className="px-2 pb-2 pt-4 text-center">
              <p className="font-serif text-2xl text-cream">{selected.caption}</p>
              <p className="mt-1 text-xs text-cream/65">{selected.alt}</p>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
