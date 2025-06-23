import { Suspense } from 'react';
import CreateAiPageContent from './CreateAiPageContent';

export default function CreateAiPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreateAiPageContent />
    </Suspense>
  );
}
