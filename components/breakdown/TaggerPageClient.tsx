'use client';

import { useRef } from 'react';
import SceneHeader from './SceneHeader';
import { TaggerEditor } from './TaggerEditor';

interface TaggerPageClientProps {
  breakdownId: string;
  currentSceneNumber: number;
  sceneLabel: string;
  totalScenes: number;
  currentPage: number;
  prevBreakdownId?: string | null;
  nextBreakdownId?: string | null;
  location?: string | null;
  castMembers?: Array<{ castName: string; characterName: string | null }>;
}

export default function TaggerPageClient({
  breakdownId,
  currentSceneNumber,
  sceneLabel,
  totalScenes,
  currentPage,
  prevBreakdownId,
  nextBreakdownId,
  location,
  castMembers,
}: TaggerPageClientProps) {
  const toggleSidebarRef = useRef<(() => void) | null>(null);

  return (
    <>
      <SceneHeader
        currentSceneNumber={currentSceneNumber}
        sceneLabel={sceneLabel}
        totalScenes={totalScenes}
        currentPage={currentPage}
        totalPages={totalScenes}
        prevBreakdownId={prevBreakdownId}
        nextBreakdownId={nextBreakdownId}
        location={location}
        castMembers={castMembers}
        onToggleSidebar={() => toggleSidebarRef.current?.()}
      />
      
      <div className="flex-1 overflow-hidden">
        <TaggerEditor 
          breakdownId={breakdownId}
          onMountToggle={(toggleFn: () => void) => { toggleSidebarRef.current = toggleFn; }}
        />
      </div>
    </>
  );
}
