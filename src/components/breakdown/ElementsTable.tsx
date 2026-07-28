'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ElementsSidebar } from './elements/ElementsSidebar';
import { ElementsToolbar } from './elements/ElementsToolbar';
import { ElementsDataTable } from './elements/ElementsDataTable';
import { CUSTOM_ID_CATEGORIES, GROUPED_CATEGORIES, GROUP_LABELS, type CustomIdCategory } from '@/lib/breakdown/constants';
import { AddGroupParentModal, AddGroupChildModal } from './elements/modals/GroupElementModals';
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
  image?: string | null;
  linked?: { id: string; screen_name: string | null; image: string | null; sub_department: string | null } | null;
  /** Set on crew members / rental items - the Department or Agency they sit under. */
  parentId?: string | null;
  parentName?: string | null;
  /** True for the Department / Agency rows themselves. */
  isParent?: boolean;
  default_qty?: number | null;
  sub_category?: string | null;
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
  /** Master department list, for the Add Department picker. */
  departmentOptions?: Array<{ id: string; name: string }>;
  /** Sub-department names, offered as role suggestions. */
  roleSuggestions?: string[];
  /** Known rental agencies, offered as suggestions when adding one. */
  agencyOptions?: Array<{ id: string; name: string }>;
  /** Master equipment categories (Camera, Lighting, ...) for the Rental grouping. */
  equipmentCategories?: Array<{ id: string; name: string }>;
}

export default function ElementsTable({
  elements,
  categories,
  screenplayId,
  departmentOptions = [],
  roleSuggestions = [],
  agencyOptions = [],
  equipmentCategories = [],
}: ElementsTableProps) {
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
  // Ids currently being re-parented / re-categorised via drag-and-drop. While an
  // id is in here the row shows a loader and is non-interactive. Cleared when
  // the server refresh delivers new `elements` (the move is then reflected).
  const [movingIds, setMovingIds] = useState<Set<string>>(new Set());
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  // string = preselected department, '' = none preselected, null = closed
  const [addCrewToDept, setAddCrewToDept] = useState<string | null>(null);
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

  // Clear the drag-move loaders once the server refresh delivers new elements
  // (the move is now reflected in the tree). Also clears if a move failed and
  // the data never changed - `movingIds` is already reset in that path.
  React.useEffect(() => {
    setMovingIds((prev) => (prev.size ? new Set() : prev));
  }, [elements]);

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

  const activeCategory = categories.find((c) => c.id === selectedCategory) ?? null;
  // Crew / Rental are two levels deep: parent rows are Departments (crew) or
  // Equipment Categories (rental).
  const isGroupedView = !!activeCategory && GROUPED_CATEGORIES.includes(activeCategory.name.toLowerCase());
  const groupConfig = GROUP_LABELS[activeCategory?.name.toLowerCase() ?? ''] ?? GROUP_LABELS['crew member'];
  const isRentalGroup = isGroupedView && activeCategory?.name.toLowerCase() === 'rental';

  // Options for the "add parent" picker: equipment categories (from the BE
  // rental module) for rental, the master department list for crew.
  const parentOptions = isRentalGroup
    ? equipmentCategories
    : groupConfig.parentFreeText
      ? agencyOptions
      : departmentOptions;

  const groupedElements: Map<string, ElementRow[]> | null = selectedCategory
    ? null
    : (() => {
        const map = new Map<string, ElementRow[]>();
        filteredElements.forEach((el) => {
          // Crew Departments / Rental Equipment Categories are grouping
          // containers, not elements - skip them so "All Elements" lists only
          // the actual crew members / equipment (each shows its parent as a
          // chip). Non-grouped categories have no parents, so nothing is lost.
          if (el.isParent) return;
          const key = el.categoryName || 'Other';
          if (!map.has(key)) map.set(key, []);
          map.get(key)!.push(el);
        });
        return map;
      })();

  // Department (or Agency) groups for the crew / rental view. Parents are the
  // group headers, so they are not listed as rows of their own.
  const parentRows = elements.filter((el) => el.categoryId === selectedCategory && el.isParent);
  const departmentGroups = isGroupedView
    ? (() => {
        const byParent = new Map<string, ElementRow[]>();
        filteredElements.forEach((el) => {
          if (el.isParent || !el.parentId) return;
          if (!byParent.has(el.parentId)) byParent.set(el.parentId, []);
          byParent.get(el.parentId)!.push(el);
        });
        return parentRows.map((p) => ({
          id: p.id,
          name: p.name,
          elementUnique: p.element_unique ?? null,
          color: p.color,
          rows: byParent.get(p.id) ?? [],
        }));
      })()
    : null;

  // Next id the backend will hand out, shown read-only in the Add modals. It
  // numbers parents and children in separate sequences, same as Element.save().
  const nextIdFor = (kind: 'parent' | 'child') => {
    const prefix = kind === 'parent' ? groupConfig.parentIdPrefix : groupConfig.childIdPrefix;
    const numbers = elements
      .filter((el) => el.categoryId === selectedCategory && !!el.isParent === (kind === 'parent'))
      .map((el) => Number((el.element_unique ?? '').replace(/\D/g, '')))
      .filter((n) => Number.isFinite(n) && n > 0);
    const next = (numbers.length ? Math.max(...numbers) : 0) + 1;
    return `${prefix}${String(next).padStart(2, '0')}`;
  };

  // Counts reflect actual elements, not the Crew Department / Rental Equipment
  // Category containers (isParent), which are grouping headers rather than items.
  const getCategoryCount = (id: string) =>
    elements.filter((el) => el.categoryId === id && !el.isParent).length;

  // -- Handlers --------------------------------------------------------------

  // Parents (Department / Agency) and children (Crew Member / Equipment) are
  // both plain elements - the backend derives DPT##/CR## and AGY##/ITM## from
  // whether parent_id is set.
  const handleAddParent = async (name: string) => {
    if (!selectedCategory) return;
    try {
      const { getOrCreateElement } = await import('@/lib/breakdown/breakdown');
      await getOrCreateElement(selectedCategory, name, screenplayId, undefined, undefined, undefined, undefined, null);
      setShowAddDepartment(false);
      router.refresh();
    } catch (error) {
      console.error(`Failed to add ${groupConfig.parent.toLowerCase()}:`, error);
      alert(`Failed to add ${groupConfig.parent.toLowerCase()}. Please try again.`);
    }
  };

  const handleAddChild = async (parentId: string, name: string, quantity: number, subCategory: string) => {
    if (!selectedCategory) return;
    try {
      const { getOrCreateElement } = await import('@/lib/breakdown/breakdown');
      await getOrCreateElement(selectedCategory, name, screenplayId, undefined, undefined, quantity, undefined, parentId, subCategory);
      setAddCrewToDept(null);
      router.refresh();
    } catch (error) {
      console.error(`Failed to add ${groupConfig.child.toLowerCase()}:`, error);
      alert(`Failed to add ${groupConfig.child.toLowerCase()}. Please try again.`);
    }
  };

  // Group headers reuse the element edit / delete modals - a Department or
  // Agency is just the parent element.
  const handleEditGroup = (parentId: string, currentName: string) => {
    openElementModal('edit', 'element', parentId, selectedCategory ?? undefined, currentName);
  };

  const handleDeleteGroup = (parentId: string, currentName: string) => {
    openElementModal('delete', 'element', parentId, undefined, currentName);
  };

  const handleMoveToDepartment = async (ids: string[], departmentId: string) => {
    setMovingIds(new Set(ids));
    try {
      const { moveElementsToParent } = await import('@/lib/breakdown/breakdown');
      await moveElementsToParent(ids, departmentId);
      setSelectedRows(new Set());
      router.refresh();
    } catch (error) {
      console.error('Failed to move to department:', error);
      setMovingIds(new Set());
      alert('Failed to move. Please try again.');
    }
  };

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
  };

  const handleModalSubmit = async () => {
    if (!modalInputValue.trim()) { alert('Please enter a name'); return; }
    try {
      if (modalTarget === 'element') {
        if (modalMode === 'edit' && modalElementId) {
          const { updateElement } = await import('@/lib/breakdown/breakdown');
          // element_unique (Cast/Crew/Rental ID) is generated server-side.
          await updateElement(modalElementId, modalInputValue.trim());
        } else if (modalMode === 'add' && modalCategoryId) {
          const { getOrCreateElement } = await import('@/lib/breakdown/breakdown');
          await getOrCreateElement(modalCategoryId, modalInputValue.trim(), screenplayId, modalCategoryIcon ?? undefined);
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

  const handleMergeElements = async (newName: string) => {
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

  const activeCategoryName = selectedCategory
    ? categories.find((c) => c.id === selectedCategory)?.name || 'All Elements'
    : 'All Elements';

  return (
    // Secondary top nav spans the full width; the category sidebar sits under it.
    <div className="flex flex-col flex-1 min-h-0">
      <ElementsToolbar
        categoryName={activeCategoryName}
        visibleCount={filteredElements.filter((el) => !el.isParent).length}
        totalElements={elements.filter((el) => !el.isParent).length}
        selectedCount={selectedRows.size}
        hasCategorySelected={!!selectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onAddElement={() => openElementModal('add', 'element', undefined, selectedCategory ?? undefined)}
        onAddCategory={() => openElementModal('add', 'category')}
        onMergeElements={() => setShowMergeModal(true)}
        onClearSelection={() => setSelectedRows(new Set())}
        onOpenDeleteConfirm={() => setShowDeleteConfirm(true)}
        groupedActions={isGroupedView ? {
          parentLabel: groupConfig.parent,
          childLabel: groupConfig.toolbarChild,
          onAddParent: () => setShowAddDepartment(true),
          onAddChild: () => setAddCrewToDept(''),
          canAddChild: parentRows.length > 0,
        } : null}
      />

      <div className="flex flex-1 min-h-0">
      <ElementsSidebar
        collapsed={sidebarCollapsed}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onOpenAddCategory={() => openElementModal('add', 'category')}
        getCategoryCount={getCategoryCount}
        totalCount={elements.filter((el) => !el.isParent).length}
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
        searchQuery={searchQuery}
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
        departmentGroups={departmentGroups}
        onMoveElementsToParent={handleMoveToDepartment}
        onAddToGroup={(parentId) => setAddCrewToDept(parentId)}
        groupChildLabel={groupConfig.toolbarChild}
        groupCountSingular={groupConfig.childCountSingular}
        groupCountPlural={groupConfig.childCountPlural}
        showGroupCode={!isRentalGroup}
        onEditGroup={handleEditGroup}
        onDeleteGroup={handleDeleteGroup}
        showQuantityColumn={isGroupedView && groupConfig.childQuantity}
        showSubCategoryColumn={isGroupedView && groupConfig.childSubCategory}
        onMoveElement={(id) => setMoveElementId(id)}
        movingIds={movingIds}
        onMoveElementsToCategory={async (ids, categoryId) => {
          setMovingIds(new Set(ids));
          try {
            const { moveElements } = await import('@/lib/breakdown/breakdown');
            await moveElements(ids, categoryId);
            setSelectedRows(new Set());
            router.refresh();
          } catch (error) {
            console.error('Failed to move elements:', error);
            setMovingIds(new Set());
            alert('Failed to move. Please try again.');
          }
        }}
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
      </div>

      {showAddDepartment && (
        <AddGroupParentModal
          title={groupConfig.addParentTitle}
          idLabel={groupConfig.parentIdLabel}
          nextId={nextIdFor('parent')}
          fieldLabel={groupConfig.addParentField}
          submitLabel={groupConfig.addParentSubmit}
          options={parentOptions}
          existingNames={parentRows.map((p) => p.name)}
          allowFreeText={groupConfig.parentFreeText}
          onClose={() => setShowAddDepartment(false)}
          onSave={handleAddParent}
        />
      )}

      {addCrewToDept !== null && (
        <AddGroupChildModal
          title={groupConfig.addChildTitle}
          idLabel={groupConfig.childIdLabel}
          nextId={nextIdFor('child')}
          parentLabel={groupConfig.parent}
          nameLabel={groupConfig.childNameLabel}
          namePlaceholder={groupConfig.childNamePlaceholder}
          submitLabel={groupConfig.addChildSubmit}
          parents={parentRows.map((p) => ({ id: p.id, name: p.name }))}
          defaultParentId={addCrewToDept || null}
          nameSuggestions={groupConfig.childQuantity ? [] : roleSuggestions}
          withQuantity={groupConfig.childQuantity}
          categoryOptions={[]}
          onClose={() => setAddCrewToDept(null)}
          onSave={handleAddChild}
        />
      )}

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
          totalCount={elements.filter((el) => !el.isParent).length}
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

      {showElementModal && (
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
        />
      )}

    </div>
  );
}
