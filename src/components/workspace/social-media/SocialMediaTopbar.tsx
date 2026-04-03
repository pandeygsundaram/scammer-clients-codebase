"use client";

import React, { useEffect, useState } from "react";
import { Bell, MessageSquare, LogOut } from "lucide-react";
import { useSession, signOut } from "next-auth/react";

interface UserProfile {
  full_name?: string;
  username?: string;
  email?: string;
  mobile?: string;
  user_type?: string;
  is_superuser?: boolean;
}
  
export function SocialMediaTopbar() {
  const { data: session, status } = useSession();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (session && (session as any).userProfile) {
      setUserProfile((session as any).userProfile);
    }
  }, [session]);

  // Get user initials for avatar
  const getUserInitials = () => {
    if (!userProfile) return "U";
    
    const name = userProfile.full_name || userProfile.username || userProfile.email || "User";
    const parts = name.split(" ");
    
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  // Get display name
  const getDisplayName = () => {
    if (!userProfile) return "User";
    return userProfile.full_name || userProfile.username || userProfile.email || "User";
  };

  // Get user role
  const getUserRole = () => {
    if (!userProfile) return "User";
    
    if (userProfile.is_superuser) {
      return "Admin";
    }
    
    if (userProfile.user_type) {
      const type = String(userProfile.user_type).toLowerCase();
      return type.charAt(0).toUpperCase() + type.slice(1);
    }
    
    return session?.user?.role || "User";
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/auth/login' });
  };

  // Loading state
  if (status === "loading") {
    return (
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="text-blue-600 font-medium">Orders</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left Side - Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="text-blue-600 font-medium">Orders</span>
        </div>

        {/* Right Side - Notifications and Profile */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Messages */}
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MessageSquare className="w-5 h-5 text-gray-600" />
          </button>

          {/* Profile */}
          <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                {getUserInitials()}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">{getDisplayName()}</p>
              <p className="text-xs text-gray-500">{getUserRole()}</p>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="ml-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
