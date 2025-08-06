
'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider } from 'next-themes'
import type { ThemeProviderProps } from 'next-themes/dist/types'

const iconPaths: { [key: string]: string } = {
  default: '/icon.svg',
  square: '/icon-square.svg',
  circle: '/icon-circle.svg',
};

const manifestPaths: { [key: string]: string } = {
  default: '/manifest-default.webmanifest',
  square: '/manifest-square.webmanifest',
  circle: '/manifest-circle.webmanifest',
};


function StyleManager() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (mounted) {
      const storedIcon = localStorage.getItem('app-icon') || 'default';
      const iconPath = iconPaths[storedIcon] || iconPaths['default'];
      const manifestPath = manifestPaths[storedIcon] || manifestPaths['default'];
      
      let link: HTMLLinkElement | null = document.querySelector("link[rel='icon']");
      if (link) {
        link.href = iconPath;
      } else {
        link = document.createElement('link');
        link.rel = 'icon';
        link.href = iconPath;
        document.head.appendChild(link);
      }
      
      let appleLink: HTMLLinkElement | null = document.querySelector("link[rel='apple-touch-icon']");
      if (appleLink) {
        appleLink.href = iconPath;
      } else {
        appleLink = document.createElement('link');
        appleLink.rel = 'apple-touch-icon';
        appleLink.href = iconPath;
        document.head.appendChild(appleLink);
      }
  
      let manifestLink: HTMLLinkElement | null = document.querySelector("link[rel='manifest']");
      if (manifestLink) {
        manifestLink.href = manifestPath;
      } else {
        manifestLink = document.createElement('link');
        manifestLink.rel = 'manifest';
        manifestLink.href = manifestPath;
        document.head.appendChild(manifestLink);
      }
    }
  }, [mounted]);

  return null;
}


export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
              {/* Ensure manifest is present during SSR to avoid layout shifts, but only a default one */}
              <link rel="icon" href="/icon.svg" />
              <link rel="apple-touch-icon" href="/icon.svg" />
              <link rel="manifest" href="/manifest-default.webmanifest" />
            </head>
            <body>{children}</body>
        </html>
    );
  }

  return (
    <NextThemesProvider {...props}>
        <StyleManager />
        {children}
    </NextThemesProvider>
  )
}
