'use client';

import { useRef, useCallback } from 'react';
import SceneHeader from './SceneHeader';
import { TaggerEditor } from './TaggerEditor';
import { QueryProvider } from '@/lib/QueryProvider';
import type { SceneContent, ElementItem, BreakdownTag } from '@/types/breakdown';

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
  initialSceneContent?: SceneContent;
  initialSceneNote?: string;
  initialElementCategories?: ElementItem[];
  initialBreakdownTags?: BreakdownTag[];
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

  const handleMountToggle = useCallback((toggleFn: () => void) => {
    toggleSidebarRef.current = toggleFn;
  }, []);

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
        <QueryProvider>
          <TaggerEditor
            screenplayId={screenplayId}
            breakdownId={breakdownId}
            initialSceneContent={initialSceneContent}
            initialSceneNote={initialSceneNote}
            initialElementCategories={initialElementCategories}
            initialBreakdownTags={initialBreakdownTags}
            onMountToggle={handleMountToggle}
          />
        </QueryProvider>
      </div>
    </>
  );
}
