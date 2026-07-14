'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ElementsSidebar } from './elements/ElementsSidebar';
import { ElementsDataTable } from './elements/ElementsDataTable';
import { CUSTOM_ID_CATEGORIES, type CustomIdCategory } from '@/lib/breakdown/constants';
import { NotesModal } from './elements/modals/NotesModal';
import { MediaAssetsModal } from './elements/modals/MediaAssetsModal';
import { DeleteElementsModal } from './elements/modals/DeleteElementsModal';
import { ElementCategoryModal } from './elements/modals/ElementCategoryModal';
import { LinkPersonModal, type PersonItem } from './elements/modals/LinkPersonModal';
import { MergeElementsModal } from './elements/modals/MergeElementsModal';
import { MoveElementsModal } from './elements/modals/MoveElementsModal';

type ElementRow = {
  index: number;
  displayIndex?: number;
  id: string;
  name: string;
  categoryId: string;
  categoryName: string | null;
  color: string;
  taggedScenes: Array<{
    tagId: string;
    breakdownId: string;
    sceneNumber: number;
    sceneLabel: string | null;
  }>;
  script?: Array<{
    breakdownId: string;
    heading: string;
    nodes?: Array<{ id: string; type: string; children: { text: string }[]; sceneLabel?: string }>;
    characters?: string[];
  }>;
  notes?: string;
  element_number?: string | null;
  element_unique?: string | null;
  linked?: { id: string; screen_name: string | null; image: string | null; sub_department: string | null } | null;
};

type CategoryItem = {
  id: string;
  name: string;
  default_color: string | null;
  icon?: string | null;
};

interface ElementsTableProps {
  elements: ElementRow[];
  categories: CategoryItem[];
  movieId: string;
  screenplayId: string;
}

export default function ElementsTable({ elements, categories, screenplayId }: ElementsTableProps) {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedScenes, setExpandedScenes] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [moveElementId, setMoveElementId] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [showElementModal, setShowElementModal] = useState(false);
  const [modalMode, setModalMode] = useState<'edit' | 'add' | 'delete'>('add');
  const [modalTarget, setModalTarget] = useState<'element' | 'category'>('element');
  const [modalElementId, setModalElementId] = useState<string | null>(null);
  const [modalCategoryId, setModalCategoryId] = useState<string | null>(null);
  const [modalInputValue, setModalInputValue] = useState('');
  const [modalCategoryColor, setModalCategoryColor] = useState('#cccccc');
  const [modalCategoryIcon, setModalCategoryIcon] = useState<string | null>(null);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [notesElementId, setNotesElementId] = useState<string | null>(null);
  const [notesElementName, setNotesElementName] = useState('');
  const [notesValue, setNotesValue] = useState('');
  const [mediaAssetsElement, setMediaAssetsElement] = useState<{ id: string; name: string } | null>(null);
  const [linkPersonState, setLinkPersonState] = useState<{
    elementId: string;
    elementName: string;
    categoryType: CustomIdCategory;
  } | null>(null);
  const [linkPersonPeople, setLinkPersonPeople] = useState<PersonItem[]>([]);
  const [linkPersonLoading, setLinkPersonLoading] = useState(false);
  const [linkPersonSelectedId, setLinkPersonSelectedId] = useState<string | null>(null);
  const [linkPersonSaving, setLinkPersonSaving] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [modalElementNumber, setModalElementNumber] = useState('');

  // Close category menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const menuElements = document.querySelectorAll('[id^="category-menu-"]');
      let isClickInsideMenu = false;
      menuElements.forEach((menu) => { if (menu.contains(target)) isClickInsideMenu = true; });
      document.querySelectorAll('[title="Category options"]').forEach((btn) => {
        if (btn.contains(target)) isClickInsideMenu = true;
      });
      if (!isClickInsideMenu && openMenuId) setOpenMenuId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId]);

  // -- Derived data ----------------------------------------------------------

  const filteredElements = elements
    .filter((el) => {
      const matchesCategory = !selectedCategory || el.categoryId === selectedCategory;
      const matchesSearch = !searchQuery || el.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .map((el, idx) => ({ ...el, displayIndex: idx + 1 }));

  const groupedElements: Map<string, ElementRow[]> | null = selectedCategory
    ? null
    : (() => {
        const map = new Map<string, ElementRow[]>();
        filteredElements.forEach((el) => {
          const key = el.categoryName || 'Other';
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push(el);
        });
        return map;
      })();

  const getCategoryCount = (id: string) => elements.filter((el) => el.categoryId === id).length;

  // -- Handlers --------------------------------------------------------------

  const handleSelectRow = (id: string) => {
    const next = new Set(selectedRows);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedRows(next);
  };

  const handleSelectAll = () => {
    setSelectedRows(
      selectedRows.size === filteredElements.length
        ? new Set()
        : new Set(filteredElements.map((el) => el.id))
    );
  };

  const handleDeleteElements = async () => {
    setIsDeleting(true);
    try {
      const { deleteElements } = await import('@/lib/breakdown/breakdown');
      await deleteElements(Array.from(selectedRows));
      setSelectedRows(new Set());
      setShowDeleteConfirm(false);
      router.refresh();
    } catch (error) {
      console.error('Failed to delete elements:', error);
      alert('Failed to delete elements. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const openElementModal = (
    mode: 'edit' | 'add' | 'delete',
    target: 'element' | 'category',
    elementId?: string,
    categoryId?: string,
    currentName?: string,
    currentColor?: string,
    currentIcon?: string | null,
  ) => {
    setModalMode(mode);
    setModalTarget(target);
    setModalElementId(elementId || null);
    setModalCategoryId(categoryId || null);
    setModalInputValue(currentName || '');
    setModalCategoryColor(currentColor || '#cccccc');
    setModalCategoryIcon(currentIcon ?? null);
    setShowElementModal(true);
  };

  const closeElementModal = () => {
    setShowElementModal(false);
    setModalInputValue('');
    setModalElementId(null);
    setModalCategoryId(null);
    setModalCategoryColor('#cccccc');
    setModalCategoryIcon(null);
    setModalElementNumber('');
  };

  const handleModalSubmit = async () => {
    if (!modalInputValue.trim()) { alert('Please enter a name'); return; }
    try {
      if (modalTarget === 'element') {
        if (modalMode === 'edit' && modalElementId) {
          const { updateElement } = await import('@/lib/breakdown/breakdown');
          await updateElement(modalElementId, modalInputValue.trim(), undefined, undefined, undefined, modalElementNumber.trim() || undefined);
        } else if (modalMode === 'add' && modalCategoryId) {
          const { getOrCreateElement } = await import('@/lib/breakdown/breakdown');
          await getOrCreateElement(modalCategoryId, modalInputValue.trim(), screenplayId, modalCategoryIcon ?? undefined, undefined, undefined, modalElementNumber.trim() || undefined);
        } else if (modalMode === 'delete' && modalElementId) {
          const { deleteElement } = await import('@/lib/breakdown/breakdown');
          await deleteElement(modalElementId);
        }
      } else {
        if (modalMode === 'edit' && modalCategoryId) {
          const { updateElementCategory } = await import('@/lib/breakdown/breakdown');
          await updateElementCategory(modalCategoryId, modalInputValue.trim());
        } else if (modalMode === 'add') {
          const { createElementCategory } = await import('@/lib/breakdown/breakdown');
          await createElementCategory(modalInputValue.trim(), screenplayId, '', modalCategoryColor);
        } else if (modalMode === 'delete' && modalCategoryId) {
          const { deleteElementCategory } = await import('@/lib/breakdown/breakdown');
          await deleteElementCategory(modalCategoryId);
        }
      }
      closeElementModal();
      router.refresh();
    } catch (error) {
      console.error('Failed to save element/category:', error);
      alert('An error occurred. Please try again.');
    }
  };

  const openNotesModal = (id: string, name: string, notes = '') => {
    setNotesElementId(id);
    setNotesElementName(name);
    setNotesValue(notes);
    setShowNotesModal(true);
  };

  const closeNotesModal = () => {
    setShowNotesModal(false);
    setNotesElementId(null);
    setNotesElementName('');
    setNotesValue('');
  };

  const handleSaveNotes = async () => {
    if (!notesElementId) return;
    try {
      const { updateElementNotes } = await import('@/lib/breakdown/breakdown');
      await updateElementNotes(notesElementId, notesValue);
      closeNotesModal();
      router.refresh();
    } catch (error) {
      console.error('Failed to save notes:', error);
      alert('Failed to save notes. Please try again.');
    }
  };

  const handleMergeElements = async (newName: string, newElementNumber?: string) => {
    setIsMerging(true);
    try {
      const { mergeElements } = await import('@/lib/breakdown/breakdown');
      const sourceIds = Array.from(selectedRows);
      await mergeElements({
        source_element_ids: sourceIds,
        name: newName,
        notes_source_element: sourceIds[0],
        user_source_element: sourceIds[0],
        main_image_source_element: sourceIds[0],
      });
      setShowMergeModal(false);
      setSelectedRows(new Set());
      router.refresh();
    } catch (error) {
      console.error('Failed to merge elements:', error);
      alert('Failed to merge elements. Please try again.');
    } finally {
      setIsMerging(false);
    }
  };

  const openLinkPerson = async (elementId: string, elementName: string, categoryType: CustomIdCategory, currentLinkedId?: string | null) => {
    setLinkPersonState({ elementId, elementName, categoryType });
    setLinkPersonSelectedId(currentLinkedId ?? null);
    setLinkPersonLoading(true);
    setLinkPersonPeople([]);
    try {
      if (categoryType === 'Rental') {
        const { getAgencyListing } = await import('@/lib/breakdown/breakdown');
        const agencies = await getAgencyListing();
        setLinkPersonPeople(
          agencies.map((a) => ({
            id: a.id,
            name: a.brand_name ?? a.registered_name ?? a.screen_name ?? 'Unknown',
            image: a.image,
            location: a.registered_name,
            isLinked: a.is_linked,
            castId: a.cast_id,
          }))
        );
      } else {
        const { getUserListing } = await import('@/lib/breakdown/breakdown');
        const userType = categoryType === 'Crew Member' ? 'crew' : 'cast';
        const people = await getUserListing(screenplayId, userType);
        setLinkPersonPeople(
          people.map((p) => ({
            id: p.id,
            name: p.screen_name ?? p.sub_department ?? p.department ?? 'Unknown',
            image: p.image,
            role: p.sub_department,
            location: p.department,
            isLinked: p.is_linked,
            castId: p.cast_id,
          }))
        );
      }
    } catch (error) {
      console.error('Failed to load people:', error);
      setLinkPersonPeople([]);
      alert('Failed to load people. Please try again.');
    } finally {
      setLinkPersonLoading(false);
    }
  };

  // â”€â”€ Render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  return (
    <div className="flex h-full">
      <ElementsSidebar
        collapsed={sidebarCollapsed}
        categories={categories}
        elements={elements.map(el => ({ id: el.id, name: el.name, color: el.color, categoryId: el.categoryId }))}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onOpenAddCategory={() => openElementModal('add', 'category')}
        onAddElement={(categoryId) => openElementModal('add', 'element', undefined, categoryId)}
        getCategoryCount={getCategoryCount}
        totalCount={elements.length}
        onEditElement={(id, name) => {
          const el = elements.find(e => e.id === id);
          openElementModal('edit', 'element', id, el?.categoryId, name);
          setModalElementNumber(el?.element_unique ?? '');
        }}
        onDeleteElement={(id, name) => openElementModal('delete', 'element', id, undefined, name)}
        onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
      />

      <ElementsDataTable
        elements={filteredElements}
        groupedElements={groupedElements}
        selectedCategory={selectedCategory}
        categories={categories}

        selectedRows={selectedRows}
        onSelectRow={handleSelectRow}
        onSelectAll={handleSelectAll}
        expandedScenes={expandedScenes}
        onToggleScenes={(id) => setExpandedScenes((prev) => ({ ...prev, [id]: !prev[id] }))}
        onOpenNotes={openNotesModal}
        onOpenMediaAssets={(id, name) => {
          const el = elements.find(e => e.id === id);
          const catName = el?.categoryName ?? '';
          if (CUSTOM_ID_CATEGORIES.includes(catName as CustomIdCategory)) {
            const linkedId = el?.linked?.id ?? null;
            openLinkPerson(id, name, catName as CustomIdCategory, linkedId);
          } else {
            setMediaAssetsElement({ id, name });
          }
        }}
        onOpenDeleteConfirm={() => setShowDeleteConfirm(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
        onAddElement={() => openElementModal('add', 'element', undefined, selectedCategory ?? undefined)}
        onAddCategory={() => openElementModal('add', 'category')}
        onMergeElements={() => setShowMergeModal(true)}
        onClearSelection={() => setSelectedRows(new Set())}
        totalElements={elements.length}
        onInlineEditSave={async (id, newName) => {
          try {
            const { updateElement } = await import('@/lib/breakdown/breakdown');
            await updateElement(id, newName);
            router.refresh();
          } catch (error) {
            console.error('Failed to save element name:', error);
            alert('Failed to save. Please try again.');
          }
        }}
        onMoveElement={(id) => setMoveElementId(id)}
        onRemoveFromScript={async (id) => {
          try {
            const { deleteElement } = await import('@/lib/breakdown/breakdown');
            await deleteElement(id);
            router.refresh();
          } catch (error) {
            console.error('Failed to remove element:', error);
            alert('Failed to remove. Please try again.');
          }
        }}
      />

      {mediaAssetsElement && (
        <MediaAssetsModal
          elementId={mediaAssetsElement.id}
          elementName={mediaAssetsElement.name}
          onClose={() => setMediaAssetsElement(null)}
        />
      )}

      {moveElementId && (
        <MoveElementsModal
          categories={categories}
          getCategoryCount={getCategoryCount}
          totalCount={elements.length}
          isMoving={isMoving}
          onMove={async (categoryId) => {
            if (!categoryId) { setMoveElementId(null); return; }
            setIsMoving(true);
            try {
              const { moveElements } = await import('@/lib/breakdown/breakdown');
              await moveElements([moveElementId], categoryId);
              setMoveElementId(null);
              router.refresh();
            } catch {
              alert('Failed to move element. Please try again.');
            } finally {
              setIsMoving(false);
            }
          }}
          onClose={() => setMoveElementId(null)}
        />
      )}

      {showMergeModal && (() => {
        const selectedElements = elements.filter(e => selectedRows.has(e.id));
        const mergedCategoryId = selectedElements[0]?.categoryId;
        const mergedCategoryName = categories.find(c => c.id === mergedCategoryId)?.name ?? 'Elements';
        return (
          <MergeElementsModal
            elements={selectedElements}
            categoryName={mergedCategoryName}
            onMerge={handleMergeElements}
            onClose={() => setShowMergeModal(false)}
            isMerging={isMerging}
          />
        );
      })()}

      {linkPersonState && (
        <LinkPersonModal
          categoryType={linkPersonState.categoryType}
          people={linkPersonPeople}
          selectedId={linkPersonSelectedId}
          loading={linkPersonLoading}
          saving={linkPersonSaving}
          onSelect={(person) => { setLinkPersonSelectedId(person.id); }}
          onConfirm={async (person) => {
            if (!linkPersonState) return;
            setLinkPersonSaving(true);
            try {
              const { connectElementToTalent } = await import('@/lib/breakdown/breakdown');
              await connectElementToTalent(linkPersonState.elementId, person.id);
              setLinkPersonState(null);
              setLinkPersonSelectedId(null);
              router.refresh();
            } catch (error) {
              console.error('Failed to link person:', error);
              alert('Failed to link. Please try again.');
            } finally {
              setLinkPersonSaving(false);
            }
          }}
          onUnlink={async () => {
            if (!linkPersonState) return;
            setLinkPersonSaving(true);
            try {
              const { connectElementToTalent } = await import('@/lib/breakdown/breakdown');
              await connectElementToTalent(linkPersonState.elementId, null);
              setLinkPersonSelectedId(null);
            } catch (error) {
              console.error('Failed to unlink person:', error);
              alert('Failed to unlink. Please try again.');
            } finally {
              setLinkPersonSaving(false);
            }
          }}
          onClose={(didUnlink) => { setLinkPersonState(null); setLinkPersonSelectedId(null); if (didUnlink) router.refresh(); }}
        />
      )}

      {showNotesModal && (
        <NotesModal
          elementName={notesElementName}
          value={notesValue}
          onChange={setNotesValue}
          onSave={handleSaveNotes}
          onClose={closeNotesModal}
        />
      )}

      {showDeleteConfirm && (
        <DeleteElementsModal
          count={selectedRows.size}
          isDeleting={isDeleting}
          onConfirm={handleDeleteElements}
          onClose={() => setShowDeleteConfirm(false)}
        />
      )}

      {showElementModal && (() => {
        const modalCategoryName = categories.find(c => c.id === modalCategoryId)?.name ?? '';
        const showElementNumber = CUSTOM_ID_CATEGORIES.includes(modalCategoryName as CustomIdCategory);
        const placeholderMap: Record<string, string> = {
          'Cast Members': 'e.g. C001',
          'Crew Member': 'e.g. CRW001',
          'Rental': 'e.g. RA001',
        };
        const labelMap: Record<string, string> = {
          'Cast Members': 'Cast ID',
          'Crew Member': 'Crew ID',
          'Rental': 'Rental ID',
        };
        return (
          <ElementCategoryModal
            mode={modalMode}
            target={modalTarget}
            inputValue={modalInputValue}
            onInputChange={setModalInputValue}
            categoryColor={modalCategoryColor}
            onColorChange={setModalCategoryColor}
            categoryIcon={modalCategoryIcon}
            onIconChange={setModalCategoryIcon}
            onSubmit={handleModalSubmit}
            onClose={closeElementModal}
            showElementNumber={showElementNumber}
            elementNumber={modalElementNumber}
            onElementNumberChange={setModalElementNumber}
            elementNumberPlaceholder={placeholderMap[modalCategoryName]}
            elementNumberLabel={labelMap[modalCategoryName]}
          />
        );
      })()}

    </div>
  );
}
