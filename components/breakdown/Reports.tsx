'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { getBreakdownsByScreenplayId, getScenePreview, getScreenplayMetadata, getBreakdownLocationInfo, getBreakdownSummary, getElementList, getElementListByScene } from '@/lib/breakdown/breakdown';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';

type SceneData = {
  id: string;
  scene_number: number;
  scene_label: string | null;
  description: string | null;
  pages: string | null;
};

type ScenePreview = {
  heading: string;
  nodes: any[];
  characters: string[];
};

type ScreenplayMetadata = {
  id: string;
  title: string;
  version: number;
  created_at: string;
  scene_count: number;
  author_name: string | null;
};

type LocationInfo = {
  locationId: string | null;
  locationName: string | null;
  googleMapUrl: string | null;
};

type ElementSummary = {
  id: string;
  name: string;
  categoryName: string | null;
  color: string;
  tags: string[];
};

type ElementListItem = {
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  tags: Array<{
    tag: string;
    scenes: Array<{
      sceneNumber: number;
      sceneLabel: string | null;
      breakdownId: string;
    }>;
  }>;
};

interface ReportsTableProps {
  screenplayId: string;
  movieId: string;
  elements?: any[];
  categories?: any[];
}

export default function ReportsTable({ screenplayId, movieId }: ReportsTableProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [reportView, setReportView] = useState<'script-order' | 'breakdown-summary' | 'element-list'>('script-order');
  const [scenes, setScenes] = useState<SceneData[]>([]);
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [selectedSceneNumber, setSelectedSceneNumber] = useState<number | null>(null);
  const [scenePreview, setScenePreview] = useState<ScenePreview | null>(null);
  const [metadata, setMetadata] = useState<ScreenplayMetadata | null>(null);
  const [locationInfo, setLocationInfo] = useState<LocationInfo | null>(null);
  const [breakdownSummary, setBreakdownSummary] = useState<ElementSummary[]>([]);
  const [elementList, setElementList] = useState<ElementListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPdfDropdown, setShowPdfDropdown] = useState(false);
  const [showViewDropdown, setShowViewDropdown] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Close view dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const dropdownButton = document.querySelector('[data-view-dropdown-btn]');
      const dropdownMenu = document.querySelector('[data-view-dropdown-menu]');
      
      if (!dropdownButton?.contains(target) && !dropdownMenu?.contains(target)) {
        setShowViewDropdown(false);
      }
    };
    
    if (showViewDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showViewDropdown]);

  // Fetch scenes when component mounts or screenplay changes
  useEffect(() => {
    const fetchScenes = async () => {
      try {
        setLoading(true);
        const breakdowns = await getBreakdownsByScreenplayId(screenplayId);
        setScenes(breakdowns);
        if (breakdowns.length > 0) {
          setSelectedSceneId(breakdowns[0].id);
          setSelectedSceneNumber(breakdowns[0].scene_number);
        }
      } catch (error) {
        console.error('Failed to fetch scenes:', error);
      } finally {
        setLoading(false);
      }
    };

    if (reportView === 'script-order' || reportView === 'breakdown-summary' || reportView === 'element-list') {
      fetchScenes();
    }
  }, [screenplayId, reportView]);

  // Fetch scene preview when selected scene changes
  useEffect(() => {
    const fetchPreview = async () => {
      if (!selectedSceneId) return;
      try {
        setLoading(true);
        const preview = await getScenePreview(selectedSceneId);
        setScenePreview(preview);
      } catch (error) {
        console.error('Failed to fetch scene preview:', error);
      } finally {
        setLoading(false);
      }
    };

    if (reportView === 'script-order' && selectedSceneId) {
      fetchPreview();
    }
  }, [selectedSceneId, reportView]);

  // Fetch screenplay metadata
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const meta = await getScreenplayMetadata(screenplayId);
        setMetadata(meta);
      } catch (error) {
        console.error('Failed to fetch screenplay metadata:', error);
      }
    };

    if (reportView === 'script-order' || reportView === 'breakdown-summary') {
      fetchMetadata();
    }
  }, [screenplayId, reportView]);

  // Fetch location info for selected scene
  useEffect(() => {
    const fetchLocation = async () => {
      if (!selectedSceneId) return;
      try {
        const locInfo = await getBreakdownLocationInfo(selectedSceneId);
        setLocationInfo(locInfo);
      } catch (error) {
        console.error('Failed to fetch location info:', error);
      }
    };

    if ((reportView === 'script-order' || reportView === 'breakdown-summary') && selectedSceneId) {
      fetchLocation();
    }
  }, [selectedSceneId, reportView]);

  // Fetch breakdown summary
  useEffect(() => {
    const fetchSummary = async () => {
      if (!selectedSceneId) return;
      try {
        const summary = await getBreakdownSummary(selectedSceneId);
        console.log('Breakdown summary data:', summary);
        setBreakdownSummary(summary);
      } catch (error) {
        console.error('Failed to fetch breakdown summary:', error);
      }
    };

    if (reportView === 'breakdown-summary' && selectedSceneId) {
      fetchSummary();
    }
  }, [selectedSceneId, reportView]);

  // Fetch element list
  useEffect(() => {
    const fetchElementList = async () => {
      try {
        let list;
        if (selectedSceneId) {
          // Fetch elements for specific scene
          list = await getElementListByScene(selectedSceneId);
        } else {
          // Fetch elements for all scenes
          list = await getElementList(screenplayId);
        }
        console.log('Element list data:', list);
        setElementList(list);
      } catch (error) {
        console.error('Failed to fetch element list:', error);
      }
    };

    if (reportView === 'element-list') {
      fetchElementList();
    }
  }, [screenplayId, reportView, selectedSceneId]);

  // PDF Generation Functions
  const generatePDF = async (allScenes: boolean = false) => {
    if (!contentRef.current) return;

    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const marginTop = 7.5; // 7.5mm top margin
      const marginLeft = 7.5; // 7.5mm left margin
      const marginRight = 7.5; // 7.5mm right margin
      const marginBottom = 7.5; // 7.5mm bottom margin
      const imgWidth = 210 - marginLeft - marginRight; // A4 width minus margins
      const pageHeight = 297 - marginTop - marginBottom; // A4 height minus margins

      // Blue-50 color in RGB (from Tailwind: rgb(239, 246, 255))
      const blue50R = 239;
      const blue50G = 246;
      const blue50B = 255;

      if (allScenes && scenes.length > 0) {
        // Generate PDF for all scenes
        for (let i = 0; i < scenes.length; i++) {
          const scene = scenes[i];
          
          // Update the selected scene to render it
          setSelectedSceneId(scene.id);
          setSelectedSceneNumber(scene.scene_number);
          
          // Wait for the component to re-render with new scene data
          await new Promise(resolve => setTimeout(resolve, 500));
          
          if (!contentRef.current) continue;
          
          const element = contentRef.current;
          
          // Get the actual dimensions including any overflow
          const rect = element.getBoundingClientRect();
          const width = Math.max(element.scrollWidth, element.offsetWidth, rect.width);
          const height = Math.max(element.scrollHeight, element.offsetHeight, rect.height);
          
          const canvas = await toPng(element, {
            quality: 0.95,
            pixelRatio: 2,
            width: width,
            height: height,
            cacheBust: true,
          });

          const imgHeight = (height * imgWidth) / width;
          
          // Add new page for each scene (except the first one)
          if (i > 0) {
            pdf.addPage();
          }
          
          // Add blue-50 background to the page
          pdf.setFillColor(blue50R, blue50G, blue50B);
          pdf.rect(0, 0, 210, 297, 'F');
          
          let heightLeft = imgHeight;
          let position = marginTop;
          
          // Add first page of current scene
          pdf.addImage(canvas, 'PNG', marginLeft, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;

          // Add additional pages if content is longer
          while (heightLeft >= 0) {
            position = marginTop + (heightLeft - imgHeight);
            pdf.addPage();
            // Add blue-50 background to each new page
            pdf.setFillColor(blue50R, blue50G, blue50B);
            pdf.rect(0, 0, 210, 297, 'F');
            pdf.addImage(canvas, 'PNG', marginLeft, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
          }
        }

        const fileName = `${metadata?.title || 'screenplay'}_all_scenes.pdf`;
        pdf.save(fileName);
      } else {
        // Generate PDF for selected scene only
        const element = contentRef.current;
        
        // Get the actual dimensions including any overflow
        const rect = element.getBoundingClientRect();
        const width = Math.max(element.scrollWidth, element.offsetWidth, rect.width);
        const height = Math.max(element.scrollHeight, element.offsetHeight, rect.height);
        
        const canvas = await toPng(element, {
          quality: 0.95,
          pixelRatio: 2,
          width: width,
          height: height,
          cacheBust: true,
        });

        const imgHeight = (height * imgWidth) / width;
        let heightLeft = imgHeight;
        let position = marginTop;

        // Add blue-50 background to the page
        pdf.setFillColor(blue50R, blue50G, blue50B);
        pdf.rect(0, 0, 210, 297, 'F');

        // Add first page
        pdf.addImage(canvas, 'PNG', marginLeft, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        // Add additional pages if content is longer
        while (heightLeft >= 0) {
          position = marginTop + (heightLeft - imgHeight);
          pdf.addPage();
          // Add blue-50 background to each new page
          pdf.setFillColor(blue50R, blue50G, blue50B);
          pdf.rect(0, 0, 210, 297, 'F');
          pdf.addImage(canvas, 'PNG', marginLeft, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        const fileName = `${metadata?.title || 'screenplay'}_scene_${selectedSceneNumber}.pdf`;
        pdf.save(fileName);
      }
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const handleDownloadSelectedScene = async () => {
    setShowPdfDropdown(false);
    await generatePDF(false);
  };

  const handleDownloadAllScenes = async () => {
    setShowPdfDropdown(false);
    await generatePDF(true);
  };

  return (
    <div className="flex h-full">
      {/* Collapsible Sidebar */}
      {(reportView === 'script-order' || reportView === 'breakdown-summary' || reportView === 'element-list') && (
        <aside
          className={`bg-white border-r border-gray-200 transition-all duration-300 flex flex-col ${
            sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-64'
          }`}
        >
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Script Scenes ({scenes.length})
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto">
            {scenes.map((scene, index) => (
              <button
                key={scene.id}
                onClick={() => {
                  setSelectedSceneId(scene.id);
                  setSelectedSceneNumber(scene.scene_number);
                }}
                className={`w-full text-left px-4 py-3 border-b border-gray-100 transition-colors hover:bg-gray-50 ${
                  selectedSceneId === scene.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-sm font-semibold text-gray-400 flex-shrink-0 w-6">
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {scene.scene_label || 'Scene'}
                    </p>
                    {scene.description && (
                      <p className="text-xs text-gray-500 truncate">
                        {scene.description}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Subheader with View Toggle and Action Buttons */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          {/* Left Section: Toggle and View Select */}
          <div className="flex items-center gap-4">
            {(reportView === 'script-order' || reportView === 'breakdown-summary' || reportView === 'element-list') && (
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                title="Toggle sidebar"
              >
                <Image
                  src="/script/toggle.svg"
                  alt="Toggle sidebar"
                  width={20}
                  height={20}
                />
              </button>
            )}

            {/* page view selector dropdown */}
            <div className="relative">
              <button
                data-view-dropdown-btn
                onClick={() => setShowViewDropdown(!showViewDropdown)}
                className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Image
                  src={
                    reportView === 'script-order'
                      ? '/icons/1r.svg'
                      : reportView === 'breakdown-summary'
                      ? '/icons/2r.svg'
                      : '/icons/3r.svg'
                  }
                  alt="View"
                  width={18}
                  height={18}
                />
                <span>
                  {reportView === 'script-order'
                    ? 'Script Order'
                    : reportView === 'breakdown-summary'
                    ? 'Breakdown Summary'
                    : 'Element List'}
                </span>
              </button>

              {/* Dropdown menu */}
              {showViewDropdown && (
                <div
                  data-view-dropdown-menu
                  className="absolute left-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
                >
                  <button
                    onClick={() => {
                      setReportView('script-order');
                      setShowViewDropdown(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                      reportView === 'script-order'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    } first:rounded-t-lg`}
                  >
                    <Image src="/icons/1r.svg" alt="Script Order" width={18} height={18} />
                    <span>Script Order</span>
                  </button>
                  <button
                    onClick={() => {
                      setReportView('breakdown-summary');
                      setShowViewDropdown(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                      reportView === 'breakdown-summary'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Image src="/icons/2r.svg" alt="Breakdown Summary" width={18} height={18} />
                    <span>Breakdown Summary</span>
                  </button>
                  <button
                    onClick={() => {
                      setReportView('element-list');
                      setShowViewDropdown(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left text-sm transition-colors ${
                      reportView === 'element-list'
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    } last:rounded-b-lg`}
                  >
                    <Image src="/icons/3r.svg" alt="Element List" width={18} height={18} />
                    <span>Element List</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Section: Action Buttons */}
          <div className="flex items-center gap-3">
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Action 1">
              <Image src="/icons/b1.svg" alt="Action 1" width={20} height={20} />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Action 2">
              <Image src="/icons/b2.svg" alt="Action 2" width={20} height={20} />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Action 3">
              <Image src="/icons/b3.svg" alt="Action 3" width={20} height={20} />
            </button>
            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" title="Action 4">
              <Image src="/icons/b4.svg" alt="Action 4" width={20} height={20} />
            </button>
            
            {/* PDF Download Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowPdfDropdown(!showPdfDropdown)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors" 
                title="Download PDF"
              >
                <Image src="/icons/b5.svg" alt="Download PDF" width={20} height={20} />
              </button>
              
              {showPdfDropdown && (
                <>
                  {/* Backdrop to close dropdown */}
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowPdfDropdown(false)}
                  />
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                    <button
                      onClick={handleDownloadSelectedScene}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>Download PDF (Selected Scene)</span>
                    </button>
                    <button
                      onClick={handleDownloadAllScenes}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>Download PDF (All Scenes)</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Main Screen - Script Order View */}
        {reportView === 'script-order' && (
          <div className={`flex-1 overflow-auto bg-blue-50 p-6 flex items-start justify-center ${!sidebarCollapsed ? '' : 'w-full'}`}>
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Loading scene...</p>
              </div>
            ) : scenePreview ? (
              <div ref={contentRef} className="max-w-4xl w-full">
                {/* Scene Header Card */}
                <div className="bg-blue-500  rounded-lg px-12 py-6 mb-6 text-white shadow-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <Image src="/script/script.svg" alt="Script" width={24} height={24} />
                        <h2 className="text-2xl font-bold">Script order</h2>
                      </div>
                      <p className="text-blue-100 text-sm">Scene preview</p>
                      {/* Metadata Info - 2 Columns */}
                      {metadata && (
                        <div className="mt-3 text-sm text-blue-100">
                          <div className="grid grid-cols-2 gap-4">
                            {/* Column 1 */}
                            <div className="space-y-1">
                              <p><span className="font-semibold">Script:</span> {metadata.title}</p>
                              <p><span className="font-semibold">Version:</span> {metadata.version}</p>
                              <p><span className="font-semibold">Created:</span> {new Date(metadata.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                            </div>
                            {/* Column 2 */}
                            <div className="space-y-1">
                              <p><span className="font-semibold">Total Scenes:</span> {metadata.scene_count}</p>
                              {locationInfo?.locationName && (
                                <p>
                                  <span className="font-semibold">Location:</span>{' '}
                                  {locationInfo.googleMapUrl ? (
                                    <a
                                      href={locationInfo.googleMapUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-200 hover:text-white underline"
                                    >
                                      {locationInfo.locationName}
                                    </a>
                                  ) : (
                                    <span>{locationInfo.locationName}</span>
                                  )}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-blue-100">Created By</p>
                      <p className="text-lg font-semibold">{metadata?.author_name || 'Admin'}</p>
                    </div>
                  </div>
                </div>

                {/* Scene Content */}
                <div className="bg-white rounded-lg px-12 py-6 shadow-sm">
                  {/* Scene Number Header */}
                  {selectedSceneNumber && (
                    <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-4">
                      <h2 className="text-2xl font-bold text-gray-900">SCENE {selectedSceneNumber}</h2>
                      <span className="text-sm text-gray-500 font-medium">Scene {selectedSceneNumber} of {scenes.length}</span>
                    </div>
                  )}
                  
                  {/* Scene content nodes */}
                  <div className="space-y-4 mt-6">
                    {scenePreview.nodes.map((node: any, idx: number) => (
                      <div key={idx} className="prose prose-sm max-w-none">
                        {node.type === 'scene' && (
                          <p className="font-semibold text-gray-900 uppercase">
                            {Array.isArray(node.children)
                              ? node.children.map((c: any) => c.text).join('\n')
                              : node.sceneLabel || ''}
                          </p>
                        )}
                        {node.type === 'action' && (
                          <p className="text-gray-700">
                            {Array.isArray(node.children)
                              ? node.children.map((c: any) => c.text).join(' ')
                              : ''}
                          </p>
                        )}
                        {node.type === 'character' && (
                          <p className="font-semibold text-blue-600 uppercase">
                            {Array.isArray(node.children)
                              ? node.children.map((c: any) => c.text).join(' ')
                              : ''}
                          </p>
                        )}
                        {node.type === 'dialogue' && (
                          <p className="text-gray-700 italic">
                            {Array.isArray(node.children)
                              ? node.children.map((c: any) => c.text).join(' ')
                              : ''}
                          </p>
                        )}
                        {node.type === 'parenthetical' && (
                          <p className="text-gray-600 italic">
                            ({Array.isArray(node.children)
                              ? node.children.map((c: any) => c.text).join(' ')
                              : ''})
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No scene selected</p>
              </div>
            )}
          </div>
        )}

        {/* Breakdown Summary View */}
        {reportView === 'breakdown-summary' && (
          <div className={`flex-1 overflow-auto bg-blue-50 p-6 flex items-start justify-center ${!sidebarCollapsed ? '' : 'w-full'}`}>
            <div ref={contentRef} className="max-w-4xl w-full">
              {/* Header Card */}
              <div className="bg-blue-500 rounded-lg px-12 py-6 mb-6 text-white shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <Image src="/icons/be2.svg" alt="Breakdown" width={24} height={24} />
                      <h2 className="text-2xl font-bold">Breakdown Summary</h2>
                    </div>
                    <p className="text-blue-100 text-sm mb-2">Scene breakdown by elements</p>
                    {metadata && (
                      <div className="text-sm text-blue-100 space-y-1">
                        <p><span className="font-semibold">Script:</span> {metadata.title} | <span className="font-semibold">Screenplay Name</span></p>
                        <p><span className="font-semibold">Created:</span> {new Date(metadata.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })} @ 7:27pm by {metadata.author_name}</p>
                        <p><span className="font-semibold">Total:</span> {metadata.scene_count} Scenes | {metadata.scene_count}/8 Pages</p>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-blue-100">User</p>
                    <p className="text-lg font-semibold">{metadata?.author_name || 'Admin'}</p>
                  </div>
                </div>
              </div>

              {/* Scene Info */}
              {selectedSceneNumber && (() => {
                const selectedScene = scenes.find(s => s.id === selectedSceneId);
                return (
                  <div className="bg-blue-100 rounded-lg p py-4 mb-6 px-12">
                    <h3 className="font-bold text-gray-900 mb-2">SCENE {selectedSceneNumber}</h3>
                    {selectedScene?.scene_label && (
                      <p className="text-sm text-gray-700 mb-1">{selectedScene.scene_label}</p>
                    )}
                    {selectedScene?.description && (
                      <p className="text-xs text-gray-600 italic mb-1">{selectedScene.description}</p>
                    )}
                    {locationInfo?.locationName && (
                      <p className="text-sm text-gray-700 mb-1">
                        {locationInfo.googleMapUrl ? (
                          <a href={locationInfo.googleMapUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                            {locationInfo.locationName}
                          </a>
                        ) : (
                          <span>{locationInfo.locationName}</span>
                        )}
                      </p>
                    )}
                    <p className="text-sm text-gray-700">Scene {selectedSceneNumber} of {scenes.length}</p>
                  </div>
                );
              })()}

              {/* Elements Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {breakdownSummary.map((element) => (
                  <div key={element.id} className="bg-white rounded-lg p-6 border-none hover:shadow-lg transition-shadow">
                    {/* Element Header with Color Dot */}
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-6 h-6 rounded-full flex-shrink-0"
                        style={{ backgroundColor: element.color }}
                      />
                      <div>
                        <h4 className="font-bold text-gray-900 uppercase">{element.categoryName || 'Element'}</h4>
                        <p className="text-xs text-gray-500">({element.tags.length})</p>
                      </div>
                    </div>

                    {/* Tags List */}
                    <ul className="space-y-1">
                      {element.tags.map((tag, idx) => (
                        <li key={idx} className="text-sm text-gray-700 flex items-start">
                          <span className="mr-2">•</span>
                          <span>{tag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {breakdownSummary.length === 0 && (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">No breakdown data available for this scene</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Placeholder for other views */}
        {reportView === 'element-list' && (
          <div className="flex-1 overflow-y-auto bg-gray-50 flex items-start justify-center p-6">
            <div ref={contentRef} className="max-w-4xl w-full">
              {/* Blue Header */}
              <div className="bg-blue-500 text-white rounded-lg p-6 mb-6">
                <div className="flex items-start gap-4 mb-4">
                  <Image
                    src="/icons/be3.svg"
                    alt="All Elements"
                    width={48}
                    height={48}
                    className="flex-shrink-0"
                  />
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">All Elements</h2>
                    <p className="text-blue-100 text-sm">
                      {metadata?.version ? `Script Version | ${metadata.title}` : metadata?.title || 'Screenplay Name'}
                    </p>
                    {metadata?.created_at && (
                      <p className="text-blue-100 text-sm">
                        Created {new Date(metadata.created_at).toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })} by {metadata.author_name || 'Admin'}
                      </p>
                    )}
                    {metadata?.scene_count && (
                      <p className="text-blue-100 text-sm">
                        {metadata.scene_count} Scenes | {metadata.scene_count}/8 Pages
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Element List */}
              <div className="space-y-4">
                {elementList.map((category, categoryIndex) => (
                  <div key={categoryIndex} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    {/* Category Header */}
                    <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 bg-gray-50">
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: category.categoryColor }}
                      />
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        {category.categoryName}
                      </span>
                      <span className="text-xs text-gray-400 ml-auto">
                        {category.tags.length} {category.tags.length === 1 ? 'tag' : 'tags'}
                      </span>
                    </div>

                    {/* Tags List */}
                    {category.tags.map((tagItem, tagIndex) => (
                      <div key={tagIndex} className="border-b border-gray-50 last:border-b-0">
                        {/* Tag Header */}
                        <div className="flex items-center gap-3 px-6 py-3 bg-white">
                          <div className="w-6 h-6 rounded flex-shrink-0 bg-blue-100 items-center justify-center flex">
                            <span className="text-xs font-medium text-blue-600">{tagItem.scenes.length}</span>
                          </div>
                          <span className="text-sm font-medium text-gray-900">{tagItem.tag}</span>
                        </div>

                        {/* Scene List for this tag */}
                        <div className="divide-y divide-gray-100 bg-white">
                          {tagItem.scenes.map((scene, sceneIndex) => (
                            <div key={sceneIndex} className="px-6 py-3 flex items-center gap-4">
                              <span className="text-sm font-medium text-gray-400 w-8 flex-shrink-0 ml-8">
                                {sceneIndex + 1}
                              </span>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{scene.sceneLabel || 'Scene'}</p>
                              </div>
                              <span className="text-sm text-gray-600">Scene {scene.sceneNumber} of {scenes.length}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {elementList.length === 0 && (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">No elements found for this screenplay</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
