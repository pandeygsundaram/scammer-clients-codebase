// components/radio/RadioTopBar.tsx
'use client';

import { Menu, Search, Bell, MessageSquare, ChevronDown, LogOut } from 'lucide-react';
import { getUserProfile, clearAuthData } from '@/lib/api/config';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

export function RadioTopBar() {
  const router = useRouter();
  const [userProfile, setUserProfile] = useState<{
    full_name?: string | null;
    first_name?: string;
    username?: string;
    mobile?: string;
  } | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const profile = getUserProfile();
    setUserProfile(profile);
  }, []);

  const handleLogout = () => {
    clearAuthData();
    router.push('/auth/login');
  };

  const displayName = userProfile?.full_name || userProfile?.first_name || userProfile?.username || 'User';
  const userInitial = displayName.charAt(0).toUpperCase();

  return (
    <header className="fixed top-0 left-[200px] right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-10">
      {/* Left Section */}
      <div className="flex items-center gap-3">
        {/* Hamburger Menu */}
        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Menu className="w-5 h-5 text-gray-600" />
        </button>

        {/* Search Bar */}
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

        {/* Language Selector */}
        <button className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-lg transition-colors">
          <span className="text-base">🇬🇧</span>
          <span className="text-sm text-gray-700">English</span>
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </button>

        {/* User Profile with Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 pl-3 pr-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{displayName}</p>
              <p className="text-xs text-gray-500">{userProfile?.mobile || 'User'}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-400 to-pink-500 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
              {userInitial}
            </div>
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </button>

          {/* Dropdown Menu */}
          {showUserMenu && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setShowUserMenu(false)}
              />
              <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-20">
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}