import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PulseLog — Micro-Changelog SaaS',
  description: 'A minimal, multi-tenant changelog platform for modern product teams.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-zinc-950 antialiased selection:bg-indigo-100 selection:text-indigo-900">
        {children}
      </body>
    </html>
  );
}
