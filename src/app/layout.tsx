import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import BottomNavBar from '@/components/BottomNavBar';
import { UIProvider } from '@/context/UIContext';

export const metadata: Metadata = {
  title: 'Walnut Notes',
  description: 'A minimalistic, mid-century modern note-taking app.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <UIProvider>
          <div className="relative flex min-h-screen flex-col">
            <main className="flex-grow pb-24">{children}</main>
            <BottomNavBar />
          </div>
          <Toaster />
        </UIProvider>
      </body>
    </html>
  );
}
