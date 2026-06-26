'use client';

import { useRef, useState } from 'react';
import SceneHeader from './SceneHeader';
import { TaggerEditor } from './TaggerEditor';
import type { ElementItem, BreakdownTag, CustomElement } from '@/types/breakdown';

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
  allBreakdowns?: Array<{ id: string; sceneNumber: number; sceneLabel: string | null }>;
  initialSceneContent?: { nodes?: CustomElement[]; characters?: string[] };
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
  allBreakdowns,
  initialSceneContent,
  initialSceneNote,
  initialElementCategories,
  initialBreakdownTags,
}: TaggerPageClientProps) {
  const toggleSidebarRef = useRef<(() => void) | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <>
      <SceneHeader
        currentSceneNumber={currentSceneNumber}
        sceneLabel={sceneLabel}
        totalScenes={totalScenes}
        currentPage={currentPage}
        prevBreakdownId={prevBreakdownId}
        nextBreakdownId={nextBreakdownId}
        location={location}
        castMembers={castMembers}
        allBreakdowns={allBreakdowns}
        sidebarCollapsed={sidebarCollapsed}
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
          onSidebarCollapsedChange={setSidebarCollapsed}
        />
      </div>
    </>
  );
}
