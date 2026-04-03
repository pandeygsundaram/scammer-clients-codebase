"use client";

import React, { useState } from "react";
import { PackageData } from "@/types";

interface ViewPackageDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  packageData: PackageData | null;
}

export function ViewPackageDrawer({ isOpen, onClose, onEdit, packageData }: ViewPackageDrawerProps) {
  const [activeTab, setActiveTab] = useState<"youtube" | "meta" | "twitter" | "linkedin">("youtube");

  if (!isOpen || !packageData) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-4xl bg-white shadow-2xl z-50 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Package Details</h2>
            <p className="text-sm text-gray-600 mt-1">{packageData.name}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onEdit}
              className="px-4 py-2 text-blue-600 border border-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              Edit Package
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Package Overview */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full mb-3 ${
                    packageData.status === "active"
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-200 text-gray-700"
                  }`}>
                    {packageData.status === "active" ? "● ACTIVE" : "● PAUSED"}
                  </span>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{packageData.name}</h3>
                  <p className="text-gray-700">{packageData.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-gray-900">
                    ₹{parseInt(packageData.price).toLocaleString("en-IN")}
                  </div>
                  <div className="text-sm text-gray-600">per package</div>
                </div>
              </div>

              {/* Active Platforms */}
              <div className="flex gap-2 mt-4">
                {packageData.platforms.youtube && (
                  <span className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                    <span>▶</span> YouTube
                  </span>
                )}
                {packageData.platforms.meta && (
                  <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    <span>f</span> Meta
                  </span>
                )}
                {packageData.platforms.twitter && (
                  <span className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                    <span>𝕏</span> X
                  </span>
                )}
                {packageData.platforms.linkedin && (
                  <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    <span>in</span> LinkedIn
                  </span>
                )}
              </div>
            </div>

            {/* Platform Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
              {packageData.platforms.youtube && (
                <button
                  onClick={() => setActiveTab("youtube")}
                  className={`px-4 py-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                    activeTab === "youtube"
                      ? "text-red-600 border-b-2 border-red-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <span>▶</span>
                  YouTube
                </button>
              )}
              {packageData.platforms.meta && (
                <button
                  onClick={() => setActiveTab("meta")}
                  className={`px-4 py-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                    activeTab === "meta"
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <span>f</span>
                  Meta
                </button>
              )}
              {packageData.platforms.twitter && (
                <button
                  onClick={() => setActiveTab("twitter")}
                  className={`px-4 py-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                    activeTab === "twitter"
                      ? "text-gray-700 border-b-2 border-gray-700"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <span>𝕏</span>
                  X (Twitter)
                </button>
              )}
              {packageData.platforms.linkedin && (
                <button
                  onClick={() => setActiveTab("linkedin")}
                  className={`px-4 py-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                    activeTab === "linkedin"
                      ? "text-blue-700 border-b-2 border-blue-700"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <span>in</span>
                  LinkedIn
                </button>
              )}
            </div>

            {/* Platform Content Details */}
            <div className="space-y-6">
              {/* YouTube Content */}
              {activeTab === "youtube" && packageData.platforms.youtube && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">YouTube Content Deliverables</h4>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-red-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">📹</span>
                        <div>
                          <div className="font-semibold text-gray-900">
                            {packageData.youtube.unlimitedVideo ? "Unlimited" : packageData.youtube.totalVideos} Videos
                          </div>
                          <div className="text-sm text-gray-600">Flexible count based on requirements</div>
                        </div>
                      </div>
                    </div>

                    {packageData.youtube.exclusiveInterview.enabled && (
                      <div className="bg-red-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">💬</span>
                          <div>
                            <div className="font-semibold text-gray-900">
                              {packageData.youtube.exclusiveInterview.count} Exclusive Interviews
                            </div>
                            <div className="text-sm text-gray-600">
                              {packageData.youtube.exclusiveInterview.min}-{packageData.youtube.exclusiveInterview.max} mins • 
                              {packageData.youtube.exclusiveInterview.minCast}-{packageData.youtube.exclusiveInterview.maxCast} cast
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.youtube.exclusiveInterview.description}</p>
                      </div>
                    )}

                    {packageData.youtube.lBands.enabled && (
                      <div className="bg-red-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">📻</span>
                          <div>
                            <div className="font-semibold text-gray-900">
                              {packageData.youtube.lBands.count} L-Bands
                            </div>
                            <div className="text-sm text-gray-600">Broadcast graphics</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.youtube.lBands.description}</p>
                      </div>
                    )}

                    {packageData.youtube.communityPosts.enabled && (
                      <div className="bg-red-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">📝</span>
                          <div>
                            <div className="font-semibold text-gray-900">
                              {packageData.youtube.communityPosts.count} Community Posts
                            </div>
                            <div className="text-sm text-gray-600">Community tab engagement</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.youtube.communityPosts.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Timeline Events */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-900 mb-3">Timeline Events</h5>
                    
                    <div className="space-y-4">
                      <div>
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Pre-Release Events</h6>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(packageData.timelineEvents.preRelease)
                            .filter(([_, enabled]) => enabled)
                            .map(([key]) => (
                              <span key={key} className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                {key.replace(/([A-Z])/g, " $1").trim()}
                              </span>
                            ))}
                        </div>
                      </div>

                      <div>
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Release Day Events</h6>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(packageData.timelineEvents.releaseDay)
                            .filter(([_, enabled]) => enabled)
                            .map(([key]) => (
                              <span key={key} className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                {key.replace(/([A-Z])/g, " $1").trim()}
                              </span>
                            ))}
                        </div>
                      </div>

                      <div>
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Post-Release Events</h6>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(packageData.timelineEvents.postRelease)
                            .filter(([_, enabled]) => enabled)
                            .map(([key]) => (
                              <span key={key} className="px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                {key.replace(/([A-Z])/g, " $1").trim()}
                              </span>
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Meta Content */}
              {activeTab === "meta" && packageData.platforms.meta && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Meta Content Deliverables</h4>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">📱</span>
                        <div>
                          <div className="font-semibold text-gray-900">
                            {packageData.meta.postsOnDemand ? "On Demand" : packageData.meta.totalPosts} Posts
                          </div>
                          <div className="text-sm text-gray-600">Flexible posting schedule</div>
                        </div>
                      </div>
                    </div>

                    {packageData.meta.stories.enabled && (
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">📱</span>
                          <div>
                            <div className="font-semibold text-gray-900">{packageData.meta.stories.count} Stories</div>
                            <div className="text-sm text-gray-600">Daily Instagram/Facebook</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.meta.stories.description}</p>
                      </div>
                    )}

                    {packageData.meta.feedPosts.enabled && (
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">📰</span>
                          <div>
                            <div className="font-semibold text-gray-900">{packageData.meta.feedPosts.count} Feed Posts</div>
                            <div className="text-sm text-gray-600">High-quality posts</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.meta.feedPosts.description}</p>
                      </div>
                    )}

                    {packageData.meta.carouselPosts.enabled && (
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">🎠</span>
                          <div>
                            <div className="font-semibold text-gray-900">{packageData.meta.carouselPosts.count} Carousels</div>
                            <div className="text-sm text-gray-600">Multi-image posts</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.meta.carouselPosts.description}</p>
                      </div>
                    )}

                    {packageData.meta.reels.enabled && (
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">🎬</span>
                          <div>
                            <div className="font-semibold text-gray-900">{packageData.meta.reels.count} Reels</div>
                            <div className="text-sm text-gray-600">{packageData.meta.reels.duration}s duration</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.meta.reels.description}</p>
                      </div>
                    )}

                    {packageData.meta.threads.enabled && (
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">🧵</span>
                          <div>
                            <div className="font-semibold text-gray-900">{packageData.meta.threads.count} Threads</div>
                            <div className="text-sm text-gray-600">Detailed stories</div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 mt-2">{packageData.meta.threads.description}</p>
                      </div>
                    )}
                  </div>

                  {/* Campaign Events */}
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-900 mb-3">Campaign Events</h5>
                    
                    <div className="space-y-4">
                      <div>
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Pre-Release Promotions</h6>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(packageData.metaCampaignEvents.preRelease)
                            .filter(([_, enabled]) => enabled)
                            .map(([key]) => (
                              <span key={key} className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                {key.replace(/([A-Z])/g, " $1").trim()}
                              </span>
                            ))}
                        </div>
                      </div>

                      <div>
                        <h6 className="text-sm font-medium text-gray-700 mb-2">Post-Release Promotions</h6>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(packageData.metaCampaignEvents.postRelease)
                            .filter(([_, enabled]) => enabled)
                            .map(([key]) => (
                              <span key={key} className="px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                {key.replace(/([A-Z])/g, " $1").trim()}
                              </span>
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Similar sections for Twitter and LinkedIn... */}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
