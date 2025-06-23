import { Suspense } from 'react';
import IconPageContent from './IconPageContent';

export default function AppIconPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <IconPageContent />
    </Suspense>
  );
}
