// components/workspace/webportals/SponsoredArticlesTab.tsx - COMPLETE WITH BACKEND INTEGRATION

'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ArticleReviewCard } from './ArticleReviewCard';
import { 
  adTypeAPI, 
  adPriceAPI, 
  contentPriorityAPI,
  contentRequirementsAPI 
} from '@/lib/api/webPortal';
import { AdType, AdPrice, ContentPriority, ContentRequirement } from '@/types/webPortal';
import toast from 'react-hot-toast';

export function SponsoredArticlesTab() {
  const [activeTab, setActiveTab] = useState<'details' | 'pricing' | 'review'>('details');
  const [showAddArticleForm, setShowAddArticleForm] = useState(false);
  const [showAddTimingForm, setShowAddTimingForm] = useState(false);
  const [showAddPriorityForm, setShowAddPriorityForm] = useState(false);
  const [editingItem, setEditingItem] = useState<string | null>(null);

  // Data states
  const [articleTypes, setArticleTypes] = useState<AdType[]>([]);
  const [publicationTimingOptions, setPublicationTimingOptions] = useState<AdPrice[]>([]);
  const [contentPriorityOptions, setContentPriorityOptions] = useState<ContentPriority[]>([]);
  const [contentRequirements, setContentRequirements] = useState<ContentRequirement[]>([]);

  // Loading states
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);
  const [isLoadingTiming, setIsLoadingTiming] = useState(true);
  const [isLoadingPriority, setIsLoadingPriority] = useState(true);
  const [isLoadingRequirements, setIsLoadingRequirements] = useState(true);

  // Form states for Ad Type
  const [articleForm, setArticleForm] = useState({
    name: '',
    description: '',
    word_count: '',
    duration: '',
    estimate_reach: '',
    base_price: '',
    content_requirement: [] as string[],
  });

  // Form states for Ad Price (Timing)
  const [timingForm, setTimingForm] = useState({
    name: '',
    description: '',
    price_multiplier: '',
  });

  // Form states for Content Priority
  const [priorityForm, setPriorityForm] = useState({
    name: '',
    description: '',
    price_multiplier: '',
  });

  // Form states for Content Requirement
  const [requirementForm, setRequirementForm] = useState({
    name: '',
    description: '',
  });
  const [showAddRequirementForm, setShowAddRequirementForm] = useState(false);

  // Load all data on mount
  useEffect(() => {
    loadArticleTypes();
    loadPublicationTiming();
    loadContentPriority();
    loadContentRequirements();
  }, []);

  // ============================================
  // LOAD FUNCTIONS
  // ============================================

  const loadArticleTypes = async () => {
    try {
      setIsLoadingArticles(true);
      const response = await adTypeAPI.getAll('sponsored_article');
      setArticleTypes(response.data.results || []);
    } catch (error) {
      console.error('Error loading article types:', error);
      toast.error('Failed to load article types');
    } finally {
      setIsLoadingArticles(false);
    }
  };

  const loadPublicationTiming = async () => {
    try {
      setIsLoadingTiming(true);
      const response = await adPriceAPI.getAll('sponsored_article');
      setPublicationTimingOptions(response.data.results || []);
    } catch (error) {
      console.error('Error loading publication timing:', error);
      toast.error('Failed to load publication timing options');
    } finally {
      setIsLoadingTiming(false);
    }
  };

  const loadContentPriority = async () => {
    try {
      setIsLoadingPriority(true);
      const response = await contentPriorityAPI.getAll('sponsored_article');
      const data = response.data;
      const items = Array.isArray(data) ? data : (data.results || []);
      setContentPriorityOptions(items);
    } catch (error) {
      console.error('Error loading content priority:', error);
      toast.error('Failed to load content priority options');
    } finally {
      setIsLoadingPriority(false);
    }
  };

  const loadContentRequirements = async () => {
    try {
      setIsLoadingRequirements(true);
      const response = await contentRequirementsAPI.getAll();
      const data = response.data;
      const items = Array.isArray(data) ? data : (data.results || []);
      setContentRequirements(items);
    } catch (error) {
      console.error('Error loading content requirements:', error);
      toast.error('Failed to load content requirements');
    } finally {
      setIsLoadingRequirements(false);
    }
  };

  // ============================================
  // ARTICLE TYPE (AD TYPE) CRUD
  // ============================================

  const handleCreateArticleType = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!articleForm.name.trim() || !articleForm.base_price) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await adTypeAPI.create({
        name: articleForm.name,
        category: 'sponsored_article',
        description: articleForm.description,
        word_count: articleForm.word_count,
        duration: articleForm.duration,
        estimate_reach: articleForm.estimate_reach,
        base_price: articleForm.base_price,
        content_requirement: articleForm.content_requirement,
      });

      toast.success('Article type created successfully');
      setShowAddArticleForm(false);
      resetArticleForm();
      loadArticleTypes();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create article type';
      toast.error(errorMessage);
    }
  };

  const handleUpdateArticleType = async (id: string) => {
    if (!articleForm.name.trim() || !articleForm.base_price) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await adTypeAPI.update(id, {
        name: articleForm.name,
        description: articleForm.description,
        word_count: articleForm.word_count,
        duration: articleForm.duration,
        estimate_reach: articleForm.estimate_reach,
        base_price: articleForm.base_price,
        content_requirement: articleForm.content_requirement,
      });

      toast.success('Article type updated successfully');
      setEditingItem(null);
      resetArticleForm();
      loadArticleTypes();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update article type';
      toast.error(errorMessage);
    }
  };

  const handleDeleteArticleType = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await adTypeAPI.delete(id);
      toast.success('Article type deleted successfully');
      loadArticleTypes();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete article type';
      toast.error(errorMessage);
    }
  };

  const handleEditArticleType = (article: AdType) => {
    setEditingItem(article.id);
    setArticleForm({
      name: article.name,
      description: article.description,
      word_count: article.word_count || '',
      duration: article.duration || '',
      estimate_reach: article.estimate_reach || '',
      base_price: article.base_price,
      content_requirement: article.content_requirement?.map(cr => cr.id.toString()) || [],
    });
    setShowAddArticleForm(true);
  };

  const resetArticleForm = () => {
    setArticleForm({
      name: '',
      description: '',
      word_count: '',
      duration: '',
      estimate_reach: '',
      base_price: '',
      content_requirement: [],
    });
  };

  // ============================================
  // PUBLICATION TIMING (AD PRICE) CRUD
  // ============================================

  const handleCreateTiming = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!timingForm.name.trim() || !timingForm.price_multiplier) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await adPriceAPI.create({
        name: timingForm.name,
        category: 'sponsored_article',
        description: timingForm.description,
        price_multiplier: timingForm.price_multiplier,
      });

      toast.success('Publication timing option created successfully');
      setShowAddTimingForm(false);
      resetTimingForm();
      loadPublicationTiming();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create timing option';
      toast.error(errorMessage);
    }
  };

  const handleDeleteTiming = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await adPriceAPI.delete(id);
      toast.success('Timing option deleted successfully');
      loadPublicationTiming();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete timing option';
      toast.error(errorMessage);
    }
  };

  const resetTimingForm = () => {
    setTimingForm({
      name: '',
      description: '',
      price_multiplier: '',
    });
  };

  // ============================================
  // CONTENT PRIORITY CRUD
  // ============================================

  const handleCreatePriority = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!priorityForm.name.trim() || !priorityForm.price_multiplier) {
      toast.error('Please fill in required fields');
      return;
    }

    try {
      await contentPriorityAPI.create({
        name: priorityForm.name,
        category: 'sponsored_article',
        description: priorityForm.description,
        price_multiplier: priorityForm.price_multiplier,
      });

      toast.success('Content priority option created successfully');
      setShowAddPriorityForm(false);
      resetPriorityForm();
      loadContentPriority();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create priority option';
      toast.error(errorMessage);
    }
  };

  const handleDeletePriority = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await contentPriorityAPI.delete(id);
      toast.success('Priority option deleted successfully');
      loadContentPriority();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete priority option';
      toast.error(errorMessage);
    }
  };

  const resetPriorityForm = () => {
    setPriorityForm({
      name: '',
      description: '',
      price_multiplier: '',
    });
  };

  // ============================================
  // CONTENT REQUIREMENTS CRUD
  // ============================================

  const handleCreateRequirement = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!requirementForm.name.trim()) {
      toast.error('Please enter requirement name');
      return;
    }

    try {
      await contentRequirementsAPI.create({
        name: requirementForm.name,
        description: requirementForm.description,
      });

      toast.success('Content requirement created successfully');
      setShowAddRequirementForm(false);
      resetRequirementForm();
      loadContentRequirements();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to create requirement';
      toast.error(errorMessage);
    }
  };

  const handleDeleteRequirement = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;

    try {
      await contentRequirementsAPI.delete(id);
      toast.success('Requirement deleted successfully');
      loadContentRequirements();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete requirement';
      toast.error(errorMessage);
    }
  };

  const resetRequirementForm = () => {
    setRequirementForm({
      name: '',
      description: '',
    });
  };

  const toggleRequirementSelection = (reqId: string) => {
    setArticleForm(prev => ({
      ...prev,
      content_requirement: prev.content_requirement.includes(reqId)
        ? prev.content_requirement.filter(id => id !== reqId)
        : [...prev.content_requirement, reqId]
    }));
  };

  return (
    <div>
      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 mb-6">
        <div className="flex gap-8 px-6">
          <button
            onClick={() => setActiveTab('details')}
            className={cn(
              "py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'details'
                ? "text-blue-600 border-blue-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            )}
          >
            Type & Details
          </button>
          <button
            onClick={() => setActiveTab('pricing')}
            className={cn(
              "py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'pricing'
                ? "text-blue-600 border-blue-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            )}
          >
            Pricing
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={cn(
              "py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === 'review'
                ? "text-blue-600 border-blue-600"
                : "text-gray-500 border-transparent hover:text-gray-700"
            )}
          >
            Review
          </button>
        </div>
      </div>

      {/* Type & Details Tab */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          {/* Manage Ad Article Types */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Manage Ad Article Types</h3>
                <p className="text-sm text-gray-600 mt-1">Add, edit, or delete sub-types for this category</p>
              </div>
              <button
                onClick={() => {
                  setShowAddArticleForm(!showAddArticleForm);
                  setEditingItem(null);
                  resetArticleForm();
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Article Type
              </button>
            </div>

            {/* Add/Edit Article Form */}
            {showAddArticleForm && (
              <form onSubmit={editingItem ? (e) => { e.preventDefault(); handleUpdateArticleType(editingItem); } : handleCreateArticleType} className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">
                  {editingItem ? 'Edit Article Type' : 'Add New Article Type'}
                </h4>
                
                <div className="space-y-4">
                  {/* Article Name & Base Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Article Name*
                      </label>
                      <input
                        type="text"
                        value={articleForm.name}
                        onChange={(e) => setArticleForm({ ...articleForm, name: e.target.value })}
                        placeholder="eg., Trailer Launch Article"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Base Price (₹)*
                      </label>
                      <input
                        type="number"
                        value={articleForm.base_price}
                        onChange={(e) => setArticleForm({ ...articleForm, base_price: e.target.value })}
                        placeholder="eg., 45000"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                  </div>

                  {/* Word Count */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Word Count
                    </label>
                    <input
                      type="text"
                      value={articleForm.word_count}
                      onChange={(e) => setArticleForm({ ...articleForm, word_count: e.target.value })}
                      placeholder="eg., 400-1000 words"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  {/* Duration & Estimated Reach */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={articleForm.duration}
                        onChange={(e) => setArticleForm({ ...articleForm, duration: e.target.value })}
                        placeholder="eg., 72 hours"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Estimated Reach
                      </label>
                      <input
                        type="text"
                        value={articleForm.estimate_reach}
                        onChange={(e) => setArticleForm({ ...articleForm, estimate_reach: e.target.value })}
                        placeholder="eg., 1,25,000 impressions"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={articleForm.description}
                      onChange={(e) => setArticleForm({ ...articleForm, description: e.target.value })}
                      placeholder="Describe this article type..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                    />
                  </div>

                  {/* Content Requirements */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Content Requirements
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowAddRequirementForm(true)}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        + Add New
                      </button>
                    </div>
                    
                    {isLoadingRequirements ? (
                      <p className="text-sm text-gray-500">Loading requirements...</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {contentRequirements.map((req) => (
                          <button
                            key={req.id}
                            type="button"
                            onClick={() => toggleRequirementSelection(req.id)}
                            className={cn(
                              "px-3 py-1 text-xs rounded-full border transition-colors",
                              articleForm.content_requirement.includes(req.id)
                                ? "bg-blue-100 text-blue-700 border-blue-200"
                                : "bg-gray-100 text-gray-700 border-gray-200 hover:border-blue-300"
                            )}
                          >
                            {req.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      {editingItem ? 'Update Article Type' : '+ Add Article Type'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddArticleForm(false);
                        setEditingItem(null);
                        resetArticleForm();
                      }}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Add Requirement Modal */}
            {showAddRequirementForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Add Content Requirement</h4>
                  <form onSubmit={handleCreateRequirement} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Requirement Name*
                      </label>
                      <input
                        type="text"
                        value={requirementForm.name}
                        onChange={(e) => setRequirementForm({ ...requirementForm, name: e.target.value })}
                        placeholder="eg., Trailer embed"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={requirementForm.description}
                        onChange={(e) => setRequirementForm({ ...requirementForm, description: e.target.value })}
                        placeholder="Describe this requirement..."
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Add Requirement
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddRequirementForm(false);
                          resetRequirementForm();
                        }}
                        className="flex-1 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Article Types List */}
            {isLoadingArticles ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : articleTypes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No article types yet. Create your first one!
              </div>
            ) : (
              <div className="space-y-3">
                {articleTypes.map((article) => (
                  <div
                    key={article.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{article.name}</h4>
                      <p className="text-sm text-gray-600">
                        ₹{article.base_price} · {article.duration} · {article.word_count}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEditArticleType(article)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteArticleType(article.id, article.name)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pricing Tab */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          {/* Publication Timing Options */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Publication Timing Options</h3>
                <p className="text-sm text-gray-600 mt-1">Configure timing choices with price multipliers</p>
              </div>
              <button
                onClick={() => setShowAddTimingForm(!showAddTimingForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            {/* Add Timing Form */}
            {showAddTimingForm && (
              <form onSubmit={handleCreateTiming} className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Timing Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Option Name*
                      </label>
                      <input
                        type="text"
                        value={timingForm.name}
                        onChange={(e) => setTimingForm({ ...timingForm, name: e.target.value })}
                        placeholder="eg., Express 24 hours"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price Multiplier (%)*
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={timingForm.price_multiplier}
                        onChange={(e) => setTimingForm({ ...timingForm, price_multiplier: e.target.value })}
                        placeholder="eg., 30"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={timingForm.description}
                      onChange={(e) => setTimingForm({ ...timingForm, description: e.target.value })}
                      placeholder="eg., publish within 24 hours"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      + Add Option
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddTimingForm(false);
                        resetTimingForm();
                      }}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Timing Options List */}
            {isLoadingTiming ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : publicationTimingOptions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No timing options yet. Create your first one!
              </div>
            ) : (
              <div className="space-y-3">
                {publicationTimingOptions.map((option) => (
                  <div
                    key={option.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{option.name}</h4>
                      <p className="text-sm text-gray-600">{option.description}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-gray-900">+{option.price_multiplier}%</span>
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteTiming(option.id, option.name)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Content Priority Options */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Content Priority Options</h3>
                <p className="text-sm text-gray-600 mt-1">Configure priority levels with price multipliers</p>
              </div>
              <button
                onClick={() => setShowAddPriorityForm(!showAddPriorityForm)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            </div>

            {/* Add Priority Form */}
            {showAddPriorityForm && (
              <form onSubmit={handleCreatePriority} className="mb-6 bg-gray-50 rounded-lg p-6 border border-gray-200">
                <h4 className="text-base font-semibold text-gray-900 mb-4">Add New Content Priority Option</h4>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Option Name*
                      </label>
                      <input
                        type="text"
                        value={priorityForm.name}
                        onChange={(e) => setPriorityForm({ ...priorityForm, name: e.target.value })}
                        placeholder="eg., Featured Priority"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Price Multiplier (%)*
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={priorityForm.price_multiplier}
                        onChange={(e) => setPriorityForm({ ...priorityForm, price_multiplier: e.target.value })}
                        placeholder="eg., 25"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={priorityForm.description}
                      onChange={(e) => setPriorityForm({ ...priorityForm, description: e.target.value })}
                      placeholder="eg., Highlighted in section"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button 
                      type="submit"
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      + Add Option
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddPriorityForm(false);
                        resetPriorityForm();
                      }}
                      className="px-6 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Priority Options List */}
            {isLoadingPriority ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
                ))}
              </div>
            ) : contentPriorityOptions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No priority options yet. Create your first one!
              </div>
            ) : (
              <div className="space-y-3">
                {contentPriorityOptions.map((option) => (
                  <div
                    key={option.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{option.name}</h4>
                      <p className="text-sm text-gray-600">{option.description}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-gray-900">+{option.price_multiplier}%</span>
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeletePriority(option.id, option.name)}
                          className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Review Tab */}
      {activeTab === 'review' && (
        <ArticleReviewCard />
      )}
    </div>
  );
}
