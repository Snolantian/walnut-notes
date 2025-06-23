import { Suspense } from 'react';
import ThemePageContent from './ThemePageContent';

export default function ThemePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ThemePageContent />
    </Suspense>
  );
}
