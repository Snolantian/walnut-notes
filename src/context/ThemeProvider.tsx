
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

  React.useEffect(() => {
    // Material You feature is disabled as it was causing build issues.
    setIsMaterialYouAvailable(false);
  }, [setIsMaterialYouAvailable]);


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
