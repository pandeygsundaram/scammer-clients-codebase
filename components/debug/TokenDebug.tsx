// components/debug/TokenDebug.tsx
'use client';

import { useEffect, useState } from 'react';
import { getAuthToken, getUserProfile } from '@/lib/api/config';

export function TokenDebug() {
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    setToken(getAuthToken());
    setProfile(getUserProfile());
  }, []);

  if (process.env.NODE_ENV === 'production') return null;

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs max-w-md z-50">
      <h3 className="font-bold mb-2">🔐 Auth Debug</h3>
      <div className="space-y-1">
        <div>
          <strong>Token:</strong> {token ? '✅ Present' : '❌ Missing'}
        </div>
        <div>
          <strong>User:</strong> {profile?.full_name || '❌ Not logged in'}
        </div>
        {token && (
          <div className="mt-2 p-2 bg-gray-800 rounded text-[10px] break-all">
            {token.substring(0, 50)}...
          </div>
        )}
      </div>
    </div>
  );
}