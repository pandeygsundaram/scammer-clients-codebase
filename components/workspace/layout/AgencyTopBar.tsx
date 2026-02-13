'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, LogOut, User, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';
import { signOut } from 'next-auth/react';

import { useResolvedUser } from '@/hooks/useResolvedUser'; // ✅ ADD

interface AgencyTopBarProps {
  userName?: string;
  userEmail?: string;
  userRole?: string;      // ✅ keep using this
  accountType?: string;   // ✅ keep using this
}

export function AgencyTopBar({
  userName,
  userEmail,
  userRole,
  accountType,
}: AgencyTopBarProps) {
  const router = useRouter();
  const [showUserMenu, setShowUserMenu] = useState(false);

  // ✅ Only resolve NAME + EMAIL like the other TopBar
  const { name: resolvedName, email: resolvedEmail } = useResolvedUser(userName);

  // ✅ Final values:
  // name/email from resolved hook (or props as fallback)
  // role/accountType ALWAYS from props (as you requested)
  const displayName = resolvedName ?? userName ?? 'User';
  const displayEmail = resolvedEmail ?? userEmail ?? '';
  const displayRole = userRole ?? '';        // ✅ props only
  const displayAccountType = accountType ?? ''; // ✅ props only

  const userInitial = (displayName?.trim()?.[0] ?? 'U').toUpperCase();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showUserMenu && !target.closest('.user-menu-container')) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu]);

  const handleLogout = async () => {
    try {
      setShowUserMenu(false);
      await signOut({ redirect: false });
      toast.success('Logged out successfully');
      router.push('/auth/login');
    } catch (error) {
      console.error('❌ Error during logout:', error);
      toast.error('Logout failed. Please try again.');
    }
  };

  return (
    <div className="fixed top-0 left-64 right-0 h-16 bg-white border-b border-gray-200 z-30">
      <div className="h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-4" />

        <div className="flex-1 max-w-md mx-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative user-menu-container">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2.5 pl-3 ml-2 border-l border-gray-200 hover:bg-gray-100 rounded-lg pr-2 py-1 transition-colors"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center">
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                  {userInitial}
                </div>
              </div>

              <div className="text-left">
                <div className="text-sm font-semibold text-gray-900">
                  {displayName}
                </div>
                {/* ✅ This line shows: Admin */}
                {/* <div className="text-xs text-gray-500">
                  {displayRole}
                </div> */}
              </div>

              <ChevronDown
                className={cn(
                  'w-4 h-4 text-gray-500 transition-transform',
                  showUserMenu && 'rotate-180'
                )}
              />
            </button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-2 z-50"
                >
                  <div className="px-4 py-3 border-b border-gray-200">
                    <div className="text-sm font-semibold text-gray-900">
                      {displayName}
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {displayEmail}
                    </div>

                    {/* ✅ shows exactly: Admin + Agency */}
                    <div className="flex items-center gap-2 mt-2">
                      {/* {displayRole && (
                        <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-600 rounded font-medium">
                          {displayRole}
                        </span>
                      )} */}
                      {displayAccountType && (
                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded font-medium">
                          {displayAccountType}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* ✅ keep these EXACTLY as you said */}
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        router.push('/profile');
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <User className="w-4 h-4" />
                      Profile Settings
                    </button>

                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        router.push('/billing');
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <Wallet className="w-4 h-4" />
                      Billing
                    </button>
                  </div>

                  <div className="border-t border-gray-200 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}