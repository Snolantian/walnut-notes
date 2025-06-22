import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import BottomNavBar from '@/components/BottomNavBar';
import { UIProvider } from '@/context/UIContext';
import { NoteProvider } from '@/context/NoteContext';
import AnimatePages from '@/components/AnimatePages';
import { ThemeProvider } from '@/context/ThemeProvider';
import { HapticProvider } from '@/context/HapticContext';
import PwaRegistry from '@/components/PwaRegistry';
import { PWAProvider } from '@/context/PWAContext';
import { Roboto } from 'next/font/google';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  display: 'swap',
  variable: '--font-roboto',
});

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
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#5c4033" />
      </head>
      <body className={`${roboto.variable} font-body antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          <PWAProvider>
            <UIProvider>
              <NoteProvider>
                <HapticProvider>
                  <PwaRegistry />
                  <div className="relative flex min-h-screen flex-col">
                    <main className="flex-grow pb-24">
                      <AnimatePages>{children}</AnimatePages>
                    </main>
                    <BottomNavBar />
                  </div>
                  <Toaster />
                </HapticProvider>
              </NoteProvider>
            </UIProvider>
          </PWAProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
