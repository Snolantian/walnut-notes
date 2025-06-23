import { Suspense } from 'react';
import CreatePageContent from './CreatePageContent';

export default function CreatePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreatePageContent />
    </Suspense>
  );
}
