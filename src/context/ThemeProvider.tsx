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
  '--background': '--sys-color-surface',
  '--foreground': '--sys-color-on-surface',
  '--card': '--sys-color-surface-container-low',
  '--card-foreground': '--sys-color-on-surface',
  '--popover': '--sys-color-surface-container',
  '--popover-foreground': '--sys-color-on-surface',
  '--primary': '--sys-color-primary',
  '--primary-foreground': '--sys-color-on-primary',
  '--secondary': '--sys-color-secondary-container',
  '--secondary-foreground': '--sys-color-on-secondary-container',
  '--muted': '--sys-color-surface-variant',
  '--muted-foreground': '--sys-color-on-surface-variant',
  '--accent': '--sys-color-tertiary-container',
  '--accent-foreground': '--sys-color-on-tertiary-container',
  '--destructive': '--sys-color-error',
  '--destructive-foreground': '--sys-color-on-error',
  '--border': '--sys-color-outline-variant',
  '--input': '--sys-color-surface-variant',
  '--ring': '--sys-color-primary',
};

/**
 * Converts a hex color string to an HSL color string.
 * @param hex The hex color string (e.g., "#RRGGBB").
 * @returns The HSL color string (e.g., "H S% L%"), or null if conversion fails.
 */
const hexToHsl = (hex: string): string | null => {
  if (!hex || hex.charAt(0) !== '#') {
    // Attempt to handle cases where system returns color names or other formats
    const tempDiv = document.createElement('div');
    tempDiv.style.color = hex;
    document.body.appendChild(tempDiv);
    const rgbColor = getComputedStyle(tempDiv).color;
    document.body.removeChild(tempDiv);

    const rgbMatch = rgbColor.match(/rgb\((\d+), (\d+), (\d+)\)/);
    if (rgbMatch) {
      const r = parseInt(rgbMatch[1], 10).toString(16).padStart(2, '0');
      const g = parseInt(rgbMatch[2], 10).toString(16).padStart(2, '0');
      const b = parseInt(rgbMatch[3], 10).toString(16).padStart(2, '0');
      hex = `#${r}${g}${b}`;
    } else {
        return null; // Cannot convert to hex
    }
  }

  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    return null;
  }

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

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

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

function AppearanceManager() {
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
    const styleId = 'material-you-styles';
    let styleTag = document.getElementById(styleId) as HTMLStyleElement | null;

    if (theme === 'material' && resolvedTheme) {
      if (!styleTag) {
        styleTag = document.createElement('style');
        styleTag.id = styleId;
        document.head.appendChild(styleTag);
      }

      let cssText = resolvedTheme === 'dark' ? '.dark {\n' : ':root {\n';
      
      for (const [appVar, sysVar] of Object.entries(colorMap)) {
        const systemColorValue = getComputedStyle(document.documentElement).getPropertyValue(sysVar).trim();
        if (systemColorValue) {
          const hslValue = hexToHsl(systemColorValue);
          if (hslValue) {
            cssText += `  ${appVar}: ${hslValue};\n`;
          }
        }
      }
      cssText += '}';
      styleTag.textContent = cssText;

    } else {
      if (styleTag) {
        styleTag.remove();
      }
    }
    
    return () => {
      // Clean up style tag if theme changes away from material
      if (theme !== 'material') {
        const styleTagToRemove = document.getElementById(styleId);
        if (styleTagToRemove) {
          styleTagToRemove.remove();
        }
      }
    };
  }, [theme, resolvedTheme]);

  return null;
}


export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider {...props}>
      <AppearanceManager />
      {children}
    </NextThemesProvider>
  )
}
