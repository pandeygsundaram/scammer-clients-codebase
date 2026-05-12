'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ElementsSidebar } from './elements/ElementsSidebar';
import { ElementsDataTable } from './elements/ElementsDataTable';
import { NotesModal } from './elements/modals/NotesModal';
import { DeleteElementsModal } from './elements/modals/DeleteElementsModal';
import { ElementCategoryModal } from './elements/modals/ElementCategoryModal';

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
  notes?: string;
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
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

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

  // ── Derived data ────────────────────────────────────────────────────────────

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

  // ── Handlers ────────────────────────────────────────────────────────────────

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
          await updateElement(modalElementId, modalInputValue.trim());
        } else if (modalMode === 'add' && modalCategoryId) {
          const { createElement } = await import('@/lib/breakdown/breakdown');
          await createElement(modalCategoryId, modalInputValue.trim(), modalCategoryIcon ?? undefined);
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
      console.error('Error:', error);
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

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-full">
      <ElementsSidebar
        collapsed={sidebarCollapsed}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onOpenAddCategory={() => openElementModal('add', 'category')}
        openMenuId={openMenuId}
        onOpenMenu={setOpenMenuId}
        getCategoryCount={getCategoryCount}
        totalCount={elements.length}
        onEditCategory={(id, name, color, icon) => openElementModal('edit', 'category', undefined, id, name, color ?? undefined, icon)}
        onDeleteCategory={(id, name) => openElementModal('delete', 'category', undefined, id, name)}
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
        onOpenDeleteConfirm={() => setShowDeleteConfirm(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
      />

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
