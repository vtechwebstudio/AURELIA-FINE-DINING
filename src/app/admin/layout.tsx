import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Admin Portal | AURELIA',
    template: '%s | AURELIA Admin',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-cream text-charcoal">{children}</div>;
}
