import { Suspense } from 'react';
import CreateVoicePageContent from './CreateVoicePageContent';

export default function CreateVoicePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreateVoicePageContent />
    </Suspense>
  );
}
