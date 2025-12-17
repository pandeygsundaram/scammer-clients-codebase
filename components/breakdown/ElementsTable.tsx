'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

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
};type CategoryItem = {
    id: string;
    name: string;
    default_color: string | null;
};

interface ElementsTableProps {
    elements: ElementRow[];
    categories: CategoryItem[];
    movieId: string;
    screenplayId: string;
}

export default function ElementsTable({ elements, categories, movieId, screenplayId }: ElementsTableProps) {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [expandedTags, setExpandedTags] = useState<Record<string, boolean>>({});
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
    const [showNotesModal, setShowNotesModal] = useState(false);
    const [notesElementId, setNotesElementId] = useState<string | null>(null);
    const [notesElementName, setNotesElementName] = useState('');
    const [notesValue, setNotesValue] = useState('');
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    // Close menu when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            const menuElements = document.querySelectorAll('[id^="category-menu-"]');
            let isClickInsideMenu = false;
            
            menuElements.forEach(menu => {
                if (menu.contains(target)) {
                    isClickInsideMenu = true;
                }
            });
            
            // Also check if click is on the menu button
            const menuButtons = document.querySelectorAll('[title="Category options"]');
            menuButtons.forEach(btn => {
                if (btn.contains(target)) {
                    isClickInsideMenu = true;
                }
            });
            
            if (!isClickInsideMenu && openMenuId) {
                setOpenMenuId(null);
            }
        };
        
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [openMenuId]);

    // Filter elements by selected category and search
    const filteredElements = elements.filter(el => {
        const matchesCategory = !selectedCategory || el.categoryId === selectedCategory;
        const matchesSearch = !searchQuery || el.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    // Re-index after filtering
    const indexedElements = filteredElements.map((el, idx) => ({
        ...el,
        displayIndex: idx + 1,
    }));

    const toggleTags = (elementId: string) => {
        setExpandedTags(prev => ({ ...prev, [elementId]: !prev[elementId] }));
    };

    const toggleScenes = (elementId: string) => {
        setExpandedScenes(prev => ({ ...prev, [elementId]: !prev[elementId] }));
    };

    // Handle row selection
    const handleSelectRow = (elementId: string) => {
        const newSelected = new Set(selectedRows);
        if (newSelected.has(elementId)) {
            newSelected.delete(elementId);
        } else {
            newSelected.add(elementId);
        }
        setSelectedRows(newSelected);
    };

    // Handle select all
    const handleSelectAll = () => {
        if (selectedRows.size === indexedElements.length) {
            setSelectedRows(new Set());
        } else {
            setSelectedRows(new Set(indexedElements.map(el => el.id)));
        }
    };

    // Delete selected elements
    const handleDeleteElements = async () => {
        if (selectedRows.size === 0) return;

        setIsDeleting(true);
        try {
            const { deleteElements } = await import('@/lib/breakdown/breakdown');
            const elementIds = Array.from(selectedRows);
            await deleteElements(elementIds);
            
            // Clear selection and refresh - in a real app, you'd use a state management solution
            setSelectedRows(new Set());
            setShowDeleteConfirm(false);
            
            // Refresh the page to reload data
            window.location.reload();
        } catch (error) {
            console.error('Failed to delete elements:', error);
            alert('Failed to delete elements. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    // Open modal for element/category edit
    const openElementModal = (mode: 'edit' | 'add' | 'delete', target: 'element' | 'category', elementId?: string, categoryId?: string, currentName?: string, currentColor?: string) => {
        setModalMode(mode);
        setModalTarget(target);
        setModalElementId(elementId || null);
        setModalCategoryId(categoryId || null);
        setModalInputValue(currentName || '');
        setModalCategoryColor(currentColor || '#cccccc');
        setShowElementModal(true);
    };

    // Close modal and reset
    const closeElementModal = () => {
        setShowElementModal(false);
        setModalInputValue('');
        setModalElementId(null);
        setModalCategoryId(null);
        setModalCategoryColor('#cccccc');
    };

    // Open notes modal
    const openNotesModal = (elementId: string, elementName: string, currentNotes: string = '') => {
        setNotesElementId(elementId);
        setNotesElementName(elementName);
        setNotesValue(currentNotes);
        setShowNotesModal(true);
    };

    // Close notes modal
    const closeNotesModal = () => {
        setShowNotesModal(false);
        setNotesElementId(null);
        setNotesElementName('');
        setNotesValue('');
    };

    // Save notes
    const handleSaveNotes = async () => {
        if (!notesElementId) return;

        try {
            const { updateElementNotes } = await import('@/lib/breakdown/breakdown');
            await updateElementNotes(notesElementId, notesValue);
            closeNotesModal();
            window.location.reload();
        } catch (error) {
            console.error('Failed to save notes:', error);
            alert('Failed to save notes. Please try again.');
        }
    };

    // Handle element/category modal submission
    const handleModalSubmit = async () => {
        if (!modalInputValue.trim()) {
            alert('Please enter a name');
            return;
        }

        try {
            if (modalTarget === 'element') {
                if (modalMode === 'edit' && modalElementId) {
                    const { updateElement } = await import('@/lib/breakdown/breakdown');
                    await updateElement(modalElementId, modalInputValue.trim());
                } else if (modalMode === 'add' && modalCategoryId) {
                    const { createElement } = await import('@/lib/breakdown/breakdown');
                    await createElement(modalCategoryId, modalInputValue.trim());
                } else if (modalMode === 'delete' && modalElementId) {
                    const { deleteElement } = await import('@/lib/breakdown/breakdown');
                    await deleteElement(modalElementId);
                }
            } else if (modalTarget === 'category') {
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
            window.location.reload();
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred. Please try again.');
        }
    };

    // Count elements per category
    const getCategoryCount = (categoryId: string) => {
        return elements.filter(el => el.categoryId === categoryId).length;
    };

    // Group elements by category when in "All Elements" view
    const getGroupedElements = () => {
        if (selectedCategory) {
            return null; // Return null for non-grouped view
        }

        const grouped = new Map<string, ElementRow[]>();
        indexedElements.forEach(el => {
            const categoryName = el.categoryName || 'Other';
            if (!grouped.has(categoryName)) {
                grouped.set(categoryName, []);
            }
            grouped.get(categoryName)!.push(el);
        });

        return grouped;
    };

    const groupedElements = getGroupedElements();

    return (
        <div className="flex h-full">
            {/* Collapsible Sidebar */}
            <aside
                className={`bg-white border-r border-gray-200 transition-all duration-300 flex flex-col ${sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-64'
                    }`}
            >
                <div className="p-4 flex-1 overflow-y-auto">


                    {/* All Elements button */}
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className={`w-full text-left px-4 py-3 rounded-lg mb-4 font-medium transition-colors ${!selectedCategory
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        All Elements ({elements.length})
                    </button>

                    {/* Categories */}
                    <div className="mb-2 flex items-center justify-between">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            Categories
                        </div>
                        <button
                            onClick={() => openElementModal('add', 'category')}
                            className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"
                            title="Add new category"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        </button>
                    </div>
                    <div className="space-y-1">
                        {categories.map(category => (
                            <div key={category.id} className="flex items-center gap-1 group">
                                <button
                                    onClick={() => setSelectedCategory(category.id)}
                                    className={`flex-1 flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${selectedCategory === category.id
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'hover:bg-gray-50 text-gray-700'
                                        }`}
                                >
                                    <span
                                        className="w-3 h-3 rounded-full flex-shrink-0"
                                        style={{ backgroundColor: category.default_color || '#cccccc' }}
                                    />
                                    <span className="flex-1 truncate">{category.name}</span>
                                    <span className="text-xs text-gray-400">
                                        {getCategoryCount(category.id)}
                                    </span>
                                </button>
                                <div className="relative">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setOpenMenuId(openMenuId === category.id ? null : category.id);
                                        }}
                                        className="p-1 rounded hover:bg-gray-200 transition-colors text-gray-500 hover:text-gray-700"
                                        title="Category options"
                                    >
                                        <Image src="/3.svg" alt="Options" width={16} height={16} />
                                    </button>
                                    {/* Category dropdown menu */}
                                    <div
                                        id={`category-menu-${category.id}`}
                                        className={`absolute right-1 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50 ${
                                            openMenuId === category.id ? '' : 'hidden'
                                        }`}
                                    >
                                    <button
                                        onClick={() => {
                                            openElementModal('edit', 'category', undefined, category.id, category.name);
                                            setOpenMenuId(null);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-lg"
                                    >
                                        Edit Name
                                    </button>
                                    <button
                                        onClick={() => {
                                            openElementModal('delete', 'category', undefined, category.id, category.name);
                                            setOpenMenuId(null);
                                        }}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg"
                                    >
                                        Delete
                                    </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </aside>



            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Header with Search */}
                <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
                    <button
                        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                        className="relative right-2 p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                        title="Collapse sidebar"
                    >
                        <Image
                            src="/script/toggle.svg"
                            alt="Toggle sidebar"
                            width={20}
                            height={20}
                        />
                    </button>
                    <div className="flex items-center gap-8 text-sm text-gray-600">
                        <span className="text-blue-600 font-medium">
                            {selectedCategory
                                ? categories.find(c => c.id === selectedCategory)?.name || 'All Elements'
                                : 'All Elements'}
                            &nbsp;({indexedElements.length})
                        </span>
                    </div>

                    {/* Search */}
                    <div className="flex-1 max-w-md">
                        <div className="relative">
                            <svg
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    {/* Spacer to push actions to the right edge */}
                    <div className="flex-1" />
                    {/* Actions */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            disabled={selectedRows.size === 0 || isDeleting}
                            className={`p-2 rounded-lg transition-colors ${
                                selectedRows.size === 0 || isDeleting
                                    ? 'text-gray-300 cursor-not-allowed'
                                    : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                            }`}
                            title={selectedRows.size === 0 ? 'Select rows to delete' : `Delete ${selectedRows.size} selected row(s)`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-auto bg-gray-50">
                    <table className="w-full bg-white">
                        <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                            <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <th className="px-6 py-3 w-12">
                                    <input
                                        type="checkbox"
                                        checked={selectedRows.size > 0 && selectedRows.size === indexedElements.length}
                                        onChange={handleSelectAll}
                                        className="rounded border-gray-300 cursor-pointer"
                                        title={selectedRows.size === indexedElements.length ? 'Deselect all' : 'Select all'}
                                    />
                                </th>
                                <th className="px-4 py-3 w-16">ID</th>
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3 w-20 text-center">Notes</th>
                                {/* <th className="px-4 py-3 w-20 text-center">Script</th> */}
                                {/* <th className="px-4 py-3 w-32 text-center">Tags</th> */}
                                <th className="px-4 py-3 w-40 text-center">Scenes</th>
                                <th className="px-4 py-3 w-12"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {/* Grouped View - When "All Elements" is selected */}
                            {groupedElements && Array.from(groupedElements.entries()).map(([categoryName, categoryElements]) => (
                                <React.Fragment key={categoryName}>
                                    {/* Category Header */}
                                    <tr className="bg-blue-50 hover:bg-blue-50">
                                        <td colSpan={8} className="px-6 py-3">
                                            <div className="flex items-center gap-2">
                                                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                                                </svg>
                                                <span className="font-semibold text-blue-900">{categoryName}</span>
                                                <span className="text-sm text-blue-600 ml-2">({categoryElements.length})</span>
                                            </div>
                                        </td>
                                    </tr>
                                    {/* Category Elements */}
                                    {categoryElements.map((el) => (
                                        <React.Fragment key={el.id}>
                                            <tr className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedRows.has(el.id)}
                                                        onChange={() => handleSelectRow(el.id)}
                                                        className="rounded border-gray-300 cursor-pointer"
                                                    />
                                                </td>
                                                <td className="px-4 py-4 text-sm text-gray-600">{el.displayIndex}</td>
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className="w-2 h-2 rounded-full flex-shrink-0"
                                                            style={{ backgroundColor: el.color }}
                                                        />
                                                        <span className="font-medium text-gray-900">{el.name}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <button
                                                        onClick={() => openNotesModal(el.id, el.name, el.notes || '')}
                                                        className={`p-1 rounded hover:bg-gray-100 ${el.notes ? 'text-blue-600 hover:text-blue-800' : 'text-gray-400 hover:text-gray-600'}`}
                                                        title="Edit notes"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                    </button>
                                                </td>
                                                {/* <td className="px-4 py-4 text-center">
                                                    <button
                                                        className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100"
                                                        title="View in script"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                    </button>
                                                </td> */}
                                                {/* <td className="px-4 py-4 text-center">
                                                    <button
                                                        onClick={() => toggleTags(el.id)}
                                                        className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600"
                                                    >
                                                        <span>Show Tags</span>
                                                        <svg
                                                            className={`w-4 h-4 transition-transform ${expandedTags[el.id] ? 'rotate-90' : ''}`}
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                        </svg>
                                                    </button>
                                                </td> */}
                                                <td className="px-4 py-4 text-center">
                                                    <button
                                                        onClick={() => toggleScenes(el.id)}
                                                        className={`inline-flex items-center gap-1 text-sm ${expandedScenes[el.id] ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                                                            }`}
                                                    >
                                                        <span>{expandedScenes[el.id] ? 'Hide Scenes' : 'Show Scenes'}</span>
                                                        <svg
                                                            className={`w-4 h-4 transition-transform ${expandedScenes[el.id] ? 'rotate-90' : ''}`}
                                                            fill="none"
                                                            stroke="currentColor"
                                                            viewBox="0 0 24 24"
                                                        >
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                        </svg>
                                                    </button>
                                                </td>
                                                {/* <td className="px-4 py-4 text-center">
                                                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                                                        </svg>
                                                    </button>
                                                </td> */}
                                            </tr>
                                            {/* Expanded Scenes Row */}
                                            {expandedScenes[el.id] && el.taggedScenes.length > 0 && (
                                                <tr key={`${el.id}-scenes`} className="bg-gray-50">
                                                    <td colSpan={8} className="px-6 py-4">
                                                        <div className="pl-8">
                                                            <div className="text-xs font-semibold text-gray-500 uppercase mb-2">
                                                                Tagged Scenes ({el.taggedScenes.length})
                                                            </div>
                                                            <div className="flex flex-wrap gap-2">
                                                                {el.taggedScenes.map((scene) => (
                                                                    <a
                                                                        key={scene.breakdownId}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        href={`/breakdown/${scene.breakdownId}/tag`}
                                                                        className="text-sm text-gray-700 hover:text-blue-600 bg-white border border-gray-200 rounded px-2 py-1"
                                                                    >
                                                                        {scene.sceneNumber} • {scene.sceneLabel || 'Scene'}
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                            {expandedScenes[el.id] && el.taggedScenes.length === 0 && (
                                                <tr key={`${el.id}-scenes-empty`} className="bg-gray-50">
                                                    <td colSpan={8} className="px-6 py-4">
                                                        <div className="pl-8 text-sm text-gray-500 italic">
                                                            No scenes tagged with this element yet.
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </React.Fragment>
                            ))}

                            {/* Regular View - When a specific category is selected */}
                            {selectedCategory && indexedElements.map((el) => (
                                <React.Fragment key={el.id}>
                                    <tr className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <input
                                                type="checkbox"
                                                checked={selectedRows.has(el.id)}
                                                onChange={() => handleSelectRow(el.id)}
                                                className="rounded border-gray-300 cursor-pointer"
                                            />
                                        </td>
                                        <td className="px-4 py-4 text-sm text-gray-600">{el.displayIndex}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className="w-2 h-2 rounded-full flex-shrink-0"
                                                    style={{ backgroundColor: el.color }}
                                                />
                                                <span className="font-medium text-gray-900">{el.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-center">
                                            <button
                                                onClick={() => openNotesModal(el.id, el.name, el.notes || '')}
                                                className={`p-1 rounded hover:bg-gray-100 ${el.notes ? 'text-blue-600 hover:text-blue-800' : 'text-gray-400 hover:text-gray-600'}`}
                                                title="Edit notes"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                </svg>
                                            </button>
                                        </td>
                                        
                                        
                                        
                                        <td className="px-4 py-4 text-center">
                                            <button
                                                onClick={() => toggleScenes(el.id)}
                                                className={`inline-flex items-center gap-1 text-sm ${expandedScenes[el.id] ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
                                                    }`}
                                            >
                                                <span>{expandedScenes[el.id] ? 'Hide Scenes' : 'Show Scenes'}</span>
                                                <svg
                                                    className={`w-4 h-4 transition-transform ${expandedScenes[el.id] ? 'rotate-90' : ''}`}
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
                                        </td>
                                        
                                    </tr>
                                    {/* Expanded Scenes Row */}
                                    {expandedScenes[el.id] && el.taggedScenes.length > 0 && (
                                        <tr key={`${el.id}-scenes`} className="bg-gray-50">
                                            <td colSpan={8} className="px-6 py-4">
                                                <div className="pl-8">
                                                    <div className="text-xs font-semibold text-gray-500 uppercase mb-2">
                                                        Tagged Scenes ({el.taggedScenes.length})
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        {el.taggedScenes.map((scene) => (
                                                            <a
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                key={scene.breakdownId} 
                                                                href={`/breakdown/${scene.breakdownId}/tag`}
                                                                className="text-sm text-gray-700 hover:text-blue-600 bg-white border border-gray-200 rounded px-2 py-1"
                                                            >
                                                                {scene.sceneNumber} • {scene.sceneLabel || 'Scene'}
                                                            </a>
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                    {expandedScenes[el.id] && el.taggedScenes.length === 0 && (
                                        <tr key={`${el.id}-scenes-empty`} className="bg-gray-50">
                                            <td colSpan={8} className="px-6 py-4">
                                                <div className="pl-8 text-sm text-gray-500 italic">
                                                    No scenes tagged with this element yet.
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}

                            {indexedElements.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                                        {searchQuery
                                            ? 'No elements match your search.'
                                            : 'No elements found. Create elements in the Tag view.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Notes Modal */}
            {showNotesModal && (
                <div className="fixed inset-0 bg-[#ffffffc6] flex items-center justify-center z-50">
                    <div className="rounded-lg shadow-lg p-6 max-w-md mx-4 bg-white">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Notes</h3>
                        <div className="mb-4">
                            <p className="text-sm text-gray-600 mb-3">Element: <span className="font-semibold">{notesElementName}</span></p>
                            <textarea
                                value={notesValue}
                                onChange={(e) => setNotesValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') closeNotesModal();
                                }}
                                placeholder="Add notes for this element..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                rows={4}
                            />
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={closeNotesModal}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveNotes}
                                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-[#ffffffc6]  flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm mx-4">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4v2m0 4v2M7.08 6.47l1.41 1.41m2.12-2.12l1.41-1.41M5.64 19.36l1.41-1.41m2.12 2.12l1.41 1.41M19.36 5.64l-1.41 1.41m-2.12-2.12l-1.41-1.41m2.12 14.24l-1.41 1.41m2.12 2.12l1.41-1.41" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">Delete Elements</h3>
                        </div>
                        <p className="text-sm text-gray-500 mb-6">
                            Are you sure you want to delete {selectedRows.size} selected element{selectedRows.size !== 1 ? 's' : ''}? This action will delete the element{selectedRows.size !== 1 ? 's' : ''} and remove all associated tags from scenes. This cannot be undone.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={isDeleting}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteElements}
                                disabled={isDeleting}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Element/Category Management Modal */}
            {showElementModal && (
                <div className="fixed inset-0 bg-[#ffffffc6] flex items-center justify-center z-100">
                    <div className="brounded-lg shadow-lg p-6 max-w-sm mx-4 bg-white">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">
                            {modalMode === 'edit' && modalTarget === 'element' && 'Edit Element Name'}
                            {modalMode === 'edit' && modalTarget === 'category' && 'Edit Category Name'}
                            {modalMode === 'add' && modalTarget === 'element' && 'Add New Element'}
                            {modalMode === 'add' && modalTarget === 'category' && 'Add New Category'}
                            {modalMode === 'delete' && 'Delete'}
                        </h3>

                        {modalMode === 'delete' ? (
                            <div>
                                <p className="text-sm text-gray-600 mb-6">
                                    Are you sure you want to delete <span className="font-semibold">{modalInputValue}</span>? This action cannot be undone.
                                </p>
                                <div className="flex gap-3 justify-end">
                                    <button
                                        onClick={closeElementModal}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleModalSubmit}
                                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <input
                                    type="text"
                                    value={modalInputValue}
                                    onChange={(e) => setModalInputValue(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleModalSubmit();
                                        if (e.key === 'Escape') closeElementModal();
                                    }}
                                    placeholder={modalTarget === 'element' ? 'Element name' : 'Category name'}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                                    autoFocus
                                />
                                {modalTarget === 'category' && modalMode === 'add' && (
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Category Color</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="color"
                                                value={modalCategoryColor}
                                                onChange={(e) => setModalCategoryColor(e.target.value)}
                                                className="w-16 h-10 rounded-lg cursor-pointer border-none"
                                            />
                                            <span className="text-sm text-gray-600">Selected: {modalCategoryColor}</span>
                                        </div>
                                    </div>
                                )}
                                <div className="flex gap-3 justify-end">
                                    <button
                                        onClick={closeElementModal}
                                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleModalSubmit}
                                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                                    >
                                        {modalMode === 'edit' ? 'Save' : 'Add'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
