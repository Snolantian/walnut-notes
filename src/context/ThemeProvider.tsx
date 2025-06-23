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


// Maps our app's CSS variables to the Material Design color roles
const colorRoleMap: Record<string, (scheme: any) => number> = {
  '--background': (scheme: any) => scheme.surface,
  '--foreground': (scheme: any) => scheme.onSurface,
  '--card': (scheme: any) => scheme.surfaceContainerLow,
  '--card-foreground': (scheme: any) => scheme.onSurface,
  '--popover': (scheme: any) => scheme.surfaceContainer,
  '--popover-foreground': (scheme: any) => scheme.onSurface,
  '--primary': (scheme: any) => scheme.primary,
  '--primary-foreground': (scheme: any) => scheme.onPrimary,
  '--secondary': (scheme: any) => scheme.secondaryContainer,
  '--secondary-foreground': (scheme: any) => scheme.onSecondaryContainer,
  '--muted': (scheme: any) => scheme.surfaceVariant,
  '--muted-foreground': (scheme: any) => scheme.onSurfaceVariant,
  '--accent': (scheme: any) => scheme.tertiaryContainer,
  '--accent-foreground': (scheme: any) => scheme.onTertiaryContainer,
  '--destructive': (scheme: any) => scheme.error,
  '--destructive-foreground': (scheme: any) => scheme.onError,
  '--border': (scheme: any) => scheme.outlineVariant,
  '--input': (scheme: any) => scheme.surfaceContainerHighest,
  '--ring': (scheme: any) => scheme.primary,
};

// Helper function to convert a hex color string to an HSL string for CSS
function hexToHslString(hex: string): string {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);

    return `${h} ${s}% ${l}%`;
}


interface CustomThemeContextType {
    isMaterialYouAvailable: boolean;
}
const CustomThemeContext = React.createContext<CustomThemeContextType>({ isMaterialYouAvailable: false });
export const useCustomTheme = () => React.useContext(CustomThemeContext);


function StyleManager({ setIsMaterialYouAvailable }: { setIsMaterialYouAvailable: (isAvailable: boolean) => void }) {
  const { theme, resolvedTheme } = useTheme();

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
    const root = document.documentElement;
    const primaryColor = getComputedStyle(root).getPropertyValue('--sys-color-primary').trim();
    const isAvailable = !!primaryColor;
    setIsMaterialYouAvailable(isAvailable);
    
    const applyM3Theme = async () => {
        try {
            const { themeFromSourceColor, argbFromHex, hexFromArgb } = await import('@material/material-color-utilities');
            const sourceColor = argbFromHex(primaryColor);
            const m3Theme = themeFromSourceColor(sourceColor);
            const scheme = resolvedTheme === 'dark' ? m3Theme.schemes.dark : m3Theme.schemes.light;

            Object.entries(colorRoleMap).forEach(([variable, getRole]) => {
                const argb = getRole(scheme);
                const hsl = hexToHslString(hexFromArgb(argb));
                root.style.setProperty(variable, hsl);
            });
            root.setAttribute('data-m3-theme-applied', 'true');
        } catch (error) {
            console.error('Failed to apply Material You theme:', error);
        }
    };
    
    const clearM3Theme = () => {
        if(root.hasAttribute('data-m3-theme-applied')) {
            Object.keys(colorRoleMap).forEach(variable => {
                root.style.removeProperty(variable);
            });
            root.removeAttribute('data-m3-theme-applied');
        }
    }

    if (isAvailable && theme === 'material') {
        applyM3Theme();
    } else {
        clearM3Theme();
    }

    return () => {
        clearM3Theme();
    };

  }, [theme, resolvedTheme, setIsMaterialYouAvailable]);

  return null;
}


export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const [isMaterialYouAvailable, setIsMaterialYouAvailable] = React.useState(false);

  return (
    <NextThemesProvider {...props}>
      <CustomThemeContext.Provider value={{ isMaterialYouAvailable }}>
        <StyleManager setIsMaterialYouAvailable={setIsMaterialYouAvailable} />
        {children}
      </CustomThemeContext.Provider>
    </NextThemesProvider>
  )
}
