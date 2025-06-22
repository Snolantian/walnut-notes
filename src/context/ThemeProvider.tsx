
'use client'

import * as React from 'react'
import { ThemeProvider as NextThemesProvider, useTheme } from 'next-themes'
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

const colorMap: { [key: string]: string } = {
  '--background': 'var(--sys-color-surface)',
  '--foreground': 'var(--sys-color-on-surface)',
  '--card': 'var(--sys-color-surface-container-low)',
  '--card-foreground': 'var(--sys-color-on-surface)',
  '--popover': 'var(--sys-color-surface-container)',
  '--popover-foreground': 'var(--sys-color-on-surface)',
  '--primary': 'var(--sys-color-primary)',
  '--primary-foreground': 'var(--sys-color-on-primary)',
  '--secondary': 'var(--sys-color-secondary-container)',
  '--secondary-foreground': 'var(--sys-color-on-secondary-container)',
  '--muted': 'var(--sys-color-surface-variant)',
  '--muted-foreground': 'var(--sys-color-on-surface-variant)',
  '--accent': 'var(--sys-color-tertiary-container)',
  '--accent-foreground': 'var(--sys-color-on-tertiary-container)',
  '--destructive': 'var(--sys-color-error)',
  '--destructive-foreground': 'var(--sys-color-on-error)',
  '--border': 'var(--sys-color-outline-variant)',
  '--input': 'var(--sys-color-surface-variant)',
  '--ring': 'var(--sys-color-primary)',
};

// New context to provide theme-related state
interface CustomThemeContextType {
    isMaterialYouAvailable: boolean;
}
const CustomThemeContext = React.createContext<CustomThemeContextType>({ isMaterialYouAvailable: false });
export const useCustomTheme = () => React.useContext(CustomThemeContext);


function StyleManager() {
  const { theme } = useTheme();
  const { isMaterialYouAvailable } = useCustomTheme();

  // Dynamic Icon & Manifest logic
  React.useEffect(() => {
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
  }, []);

  // Material You theme logic
  React.useEffect(() => {
    const styleId = 'material-you-styles';
    let styleTag = document.getElementById(styleId) as HTMLStyleElement | null;

    if (isMaterialYouAvailable && theme === 'material') {
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = styleId;
        document.head.appendChild(styleTag);
      }

      const cssDeclarations = Object.entries(colorMap)
        .map(([appVar, sysVar]) => `${appVar}: ${sysVar};`)
        .join('\n');
      
      const cssText = `
        [data-theme='material'] {
          ${cssDeclarations}
        }
      `;
      
      styleTag.textContent = cssText;

    } else {
      if (styleTag) {
        styleTag.remove();
      }
    }
  }, [theme, isMaterialYouAvailable]);

  return null;
}


export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [isMaterialYouAvailable, setIsMaterialYouAvailable] = React.useState(false);

  React.useEffect(() => {
    // Perform check after mount when CSS variables are available.
    // A small delay ensures the browser has had time to apply system styles.
    const timer = setTimeout(() => {
        if (typeof window !== 'undefined' && 'getComputedStyle' in window) {
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--sys-color-primary').trim();
            setIsMaterialYouAvailable(!!primaryColor);
        }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <NextThemesProvider {...props}>
      <CustomThemeContext.Provider value={{ isMaterialYouAvailable }}>
        <StyleManager />
        {children}
      </CustomThemeContext.Provider>
    </NextThemesProvider>
  )
}
