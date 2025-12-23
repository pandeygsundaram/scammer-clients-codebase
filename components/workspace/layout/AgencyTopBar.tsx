// components/workspace/layout/AgencyTopBar.tsx
'use client';

import { Search, Bell, MessageSquare, ChevronDown } from 'lucide-react';
import Image from 'next/image';

interface AgencyTopBarProps {
  userName?: string;
  userRole?: string;
}

export function AgencyTopBar({ userName = 'Sam', userRole = 'Admin' }: AgencyTopBarProps) {
  return (
    <div className="fixed top-0 left-[200px] right-0 h-16 bg-white border-b border-gray-200 z-20">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Search */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Messages */}
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MessageSquare className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
          </button>

          {/* Language Selector */}
          <button className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors">
            <div className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center bg-gray-100">
              <span className="text-xs font-semibold">🇬🇧</span>
            </div>
            <span className="text-sm font-medium text-gray-700">English</span>
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </button>

          {/* User Profile */}
          <button className="flex items-center gap-3 pl-3 pr-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <div className="text-right">
              <div className="text-sm font-semibold text-gray-900">{userName}</div>
              <div className="text-xs text-gray-500">{userRole}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
              <span className="text-white text-sm font-semibold">
                {userName.charAt(0)}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );
}