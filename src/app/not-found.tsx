import Link from 'next/link';
import { AureliaLogo } from '@/components/ui/AureliaLogo';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-charcoal px-6 text-center text-cream"
    >
      <AureliaLogo theme="light" className="mb-10" />
      <p className="eyebrow-light mb-4">Error 404</p>
      <h1 className="font-serif text-5xl font-light tracking-tight text-white sm:text-6xl">
        Table Not Found
      </h1>
      <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/70">
        The page you are looking for may have moved or is no longer on the menu. Let us guide you back to our dining room.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn-primary">
          Return Home
        </Link>
        <Link href="/menu" className="btn-outline-light">
          Explore Menu
        </Link>
      </div>
    </main>
  );
}
