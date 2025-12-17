'use client';

import { useRef } from 'react';
import SceneHeader from './SceneHeader';
import { TaggerEditor } from './TaggerEditor';

interface TaggerPageClientProps {
  screenplayId: string;
  breakdownId: string;
  currentSceneNumber: number;
  sceneLabel: string;
  totalScenes: number;
  currentPage: number;
  prevBreakdownId?: string | null;
  nextBreakdownId?: string | null;
  location?: string | null;
  castMembers?: Array<{ castName: string; characterName: string | null }>;
  initialSceneContent?: any;
  initialSceneNote?: string;
  initialElementCategories?: any[];
  initialBreakdownTags?: any[];
}

export default function TaggerPageClient({
  screenplayId,
  breakdownId,
  currentSceneNumber,
  sceneLabel,
  totalScenes,
  currentPage,
  prevBreakdownId,
  nextBreakdownId,
  location,
  castMembers,
  initialSceneContent,
  initialSceneNote,
  initialElementCategories,
  initialBreakdownTags,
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
          screenplayId={screenplayId}
          breakdownId={breakdownId}
          initialSceneContent={initialSceneContent}
          initialSceneNote={initialSceneNote}
          initialElementCategories={initialElementCategories}
          initialBreakdownTags={initialBreakdownTags}
          onMountToggle={(toggleFn: () => void) => { toggleSidebarRef.current = toggleFn; }}
        />
      </div>
    </>
  );
}
