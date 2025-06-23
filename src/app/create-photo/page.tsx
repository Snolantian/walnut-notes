import { Suspense } from 'react';
import CreatePhotoPageContent from './CreatePhotoPageContent';

export default function CreatePhotoPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreatePhotoPageContent />
    </Suspense>
  );
}
