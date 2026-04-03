// components/radio/RadioTopBar.tsx - 200px SIDEBAR OFFSET
'use client';

import { Menu, Search, Bell, MessageSquare, ChevronDown } from 'lucide-react';

export function RadioTopBar() {
  return (
    <header className="fixed top-0 left-[200px] right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-10">
      {/* Left Section */}
      <div className="flex items-center gap-3">
        {/* Hamburger Menu */}
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Menu className="w-5 h-5 text-gray-600" />
        </button>

        {/* Search Bar - WHITE BACKGROUND */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search"
            className="w-[260px] pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Bell className="w-5 h-5 text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* Messages */}
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <MessageSquare className="w-5 h-5 text-gray-600" />
        </button>

        {/* Language Selector with Flag */}
        <button className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors">
          <div className="w-5 h-5 rounded-sm overflow-hidden flex items-center justify-center">
            <span className="text-base">🇬🇧</span>
          </div>
          <span className="text-sm text-gray-700">English</span>
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </button>

        {/* User Profile */}
        <button className="flex items-center gap-3 pl-3 pr-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">Sam</p>
            <p className="text-xs text-gray-500">Admin</p>
          </div>
          <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
            <img 
              src="/avatars/sam.jpg" 
              alt="Sam" 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.nextElementSibling as HTMLElement;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <div className="hidden w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 items-center justify-center text-white font-semibold text-sm">
              S
            </div>
          </div>
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </button>
      </div>
    </header>
  );
}
