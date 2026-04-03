"use client";

import React from "react";
import { Edit, CheckCircle } from "lucide-react";

interface InfluencerProfileProps {
  onCreatePackage: () => void;
}

export function InfluencerProfile({
  onCreatePackage,
}: InfluencerProfileProps) {
  return (
    <div className="max-w-7xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-sm mb-6">
        <div className="p-6">
          <div className="flex items-start gap-6">
            {/* Profile Image */}
            <div className="relative">
              <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                <div className="text-4xl font-bold text-gray-400">TV9</div>
              </div>
              <button className="absolute bottom-2 right-2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors">
                <Edit className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-1">
                    TV9 Kannada
                  </h1>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full">
                      Brand
                    </span>
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 text-sm rounded-full">
                      News Channel
                    </span>
                  </div>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </button>
              </div>

              <p className="text-gray-600 mb-4 leading-relaxed">
                Leading Kannada news channel with extensive reach across
                Karnataka. Specializing in breaking news, exclusive interviews,
                and film industry coverage.
              </p>

              {/* Info Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Location</p>
                  <p className="text-sm font-medium text-gray-900">
                    Bengaluru, Karnataka
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Response</p>
                  <p className="text-sm font-medium text-gray-900">2-4 hours</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Role</p>
                  <p className="text-sm font-medium text-gray-900 flex items-center gap-1">
                    Entertainer
                    <span className="text-gray-400">|</span>
                    Educator
                    <span className="text-gray-400">|</span>
                    Influencer
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Categories</p>
                  <p className="text-sm font-medium text-gray-900">
                    Film | OTT | Food
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Language</p>
                  <p className="text-sm font-medium text-gray-900">
                    Kannada English Live Events
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-t border-gray-200 mt-6 pt-4">
            <div className="flex gap-8">
              <button className="pb-2 text-sm font-medium text-blue-600 border-b-2 border-blue-600">
                Services & Packages
              </button>
              <button className="pb-2 text-sm font-medium text-gray-500 hover:text-gray-900">
                Overview
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Package Management Section */}
      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              Package Management
            </h2>
            <button
              onClick={onCreatePackage}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <span className="text-lg">+</span>
              Create New Package
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Create and manage your multi-platform service packages
          </p>

          {/* Package Stats */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-gray-900">Total Packages:</span>
              <span className="text-blue-600 font-semibold">8</span>
            </div>
            <div className="w-px h-4 bg-gray-300"></div>
            <input
              type="text"
              placeholder="Search packages..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">
              Grid
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors">
              List
            </button>
          </div>

          {/* Package Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((index) => (
              <PackageCard key={index} />
            ))}
          </div>
        </div>
      </div>

      {/* Recent Work Section */}
      <div className="bg-white rounded-lg shadow-sm mt-6 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Recent Work</h2>
          <button className="text-sm text-blue-600 hover:text-blue-700">
            View All
          </button>
        </div>
        {/* Recent work content would go here */}
      </div>

      {/* Platform Performance Section */}
      <div className="bg-white rounded-lg shadow-sm mt-6 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Platform Performance
          </h2>
          <button className="flex items-center gap-2 px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
            <span className="text-lg">+</span>
            Add Platform
          </button>
        </div>

        {/* Platform Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* YouTube Stats */}
          <PlatformStats
            platform="YouTube"
            handle="@TV9Kannada"
            engagement="4.5%"
            subscribers="5.20M"
            subscriberGrowth="+3.2%"
            views28d="48.50M"
            watchTime="2.85Mh"
            avgViews="285K"
            frequency="15-20 videos/day"
            avgLength="8:45"
            topVideoViews="4.20M"
            icon="youtube"
          />

          {/* Instagram Stats */}
          <PlatformStats
            platform="Instagram"
            handle="@tv9kannada"
            engagement="3.2%"
            followers="890K"
            followerGrowth="+2.8%"
            reach28d="5.20M"
            impressions="12.40M"
            engagementRate="3.2%"
            stories="145K"
            reels="380K"
            postsPerWeek="35"
            visits="285K"
            icon="instagram"
          />

          {/* Facebook Stats */}
          <PlatformStats
            platform="Facebook"
            handle="@TV9Kannada"
            engagement="2.8%"
            followers="3.10M"
            followerGrowth="-2.1%"
            pageViews="1.85M"
            reach28d="8.90M"
            engagementMetric="2.45M"
            icon="facebook"
          />

          {/* Threads Stats */}
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-xl">@</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Threads</h3>
                  <p className="text-sm text-gray-500">@tv9kannada</p>
                </div>
              </div>
              <span className="text-sm text-gray-500">ENGAGEMENT --</span>
            </div>
            <div className="text-center py-8 text-gray-400">
              <p className="text-sm">Data integration in progress</p>
            </div>
          </div>
        </div>
      </div>

      {/* Service Coverage Section */}
      <div className="bg-white rounded-lg shadow-sm mt-6 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Pre-Release</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            "Film Title Reveal Coverage",
            "Cast & Crew Interviews",
            "Music Launch Event Coverage",
            "Press Conference Live Streaming",
            "Trailer Launch Special Segment",
          ].map((service, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-sm text-gray-700"
            >
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <span>{service}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm mt-6 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Release Day</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            "1st Day 1st Show Coverage",
            "Theatre Visit Live",
            "Audience Reaction Compilation",
            "Celebrity Support Coverage",
          ].map((service, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-sm text-gray-700"
            >
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <span>{service}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm mt-6 p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Post-Release</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[
            "Success Meet Coverage",
            "Box Office Updates",
            "Panel Discussion with Team",
            "Review Round-up",
          ].map((service, index) => (
            <div
              key={index}
              className="flex items-center gap-2 text-sm text-gray-700"
            >
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <span>{service}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PackageCard() {
  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded mb-2">
            ACTIVE
          </span>
          <h3 className="font-semibold text-gray-900">New Package</h3>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-3">
        Comprehensive multi-platform promotion package
      </p>

      <div className="mb-4">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-gray-900">₹325,000</span>
          <span className="text-sm text-gray-500">/ package</span>
        </div>
      </div>

      {/* Platform Icons */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 text-xs rounded">
          <span>▶</span>
          <span>YouTube</span>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded">
          <span>f</span>
          <span>Meta</span>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
          <span>𝕏</span>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded">
          <span>in</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <button className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors">
          <Edit className="w-4 h-4" />
        </button>
        <button className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
        </button>
        <button className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

function PlatformStats({
  platform,
  handle,
  engagement,
  ...stats
}: {
  platform: string;
  handle: string;
  engagement: string;
  [key: string]: string;
}) {
  return (
    <div className="border border-gray-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
            <span className="text-xl">▶</span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{platform}</h3>
            <p className="text-sm text-gray-500">{handle}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 mb-1">ENGAGEMENT</p>
          <p className="text-lg font-semibold text-gray-900">{engagement}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {Object.entries(stats).map(([key, value]) => (
          <div key={key}>
            <p className="text-xs text-gray-500 mb-1 capitalize">
              {key.replace(/([A-Z])/g, " $1").trim()}
            </p>
            <p className="text-sm font-medium text-gray-900">{String(value)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
