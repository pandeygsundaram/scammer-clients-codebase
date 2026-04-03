// components/workspace/settings/ProfileSettingsDebug.tsx
// TEMPORARY DEBUG COMPONENT - Remove after fixing the issue

'use client';

import { useState } from 'react';
import { userAccountAPI } from '@/lib/api/userAccountAPI';
import { getAuthToken } from '@/lib/api/config';

export function ProfileSettingsDebug() {
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const runDiagnostics = async () => {
    setIsLoading(true);
    const results: any = {
      timestamp: new Date().toISOString(),
      tests: {},
    };

    try {
      // Test 1: Check token
      console.log('🔍 Test 1: Checking auth token...');
      const token = await getAuthToken();
      results.tests.token = {
        exists: !!token,
        preview: token ? token.substring(0, 30) + '...' : 'No token',
        length: token?.length || 0,
      };

      // Test 2: Fetch profile
      console.log('🔍 Test 2: Fetching profile...');
      try {
        const profile = await userAccountAPI.getProfile();
        results.tests.getProfile = {
          success: true,
          hasData: !!profile.registered_name,
          dataPreview: {
            registered_name: profile.registered_name || '(empty)',
            brand_name: profile.brand_name || '(empty)',
            city: profile.city || '(empty)',
            email: profile.contact_person_email || '(empty)',
          },
          userId: profile.user?.email || 'No user email',
        };
      } catch (error) {
        results.tests.getProfile = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }

      // Test 3: Update with test data
      console.log('🔍 Test 3: Testing update...');
      try {
        const testUpdate = await userAccountAPI.updateProfile({
          registered_name: 'TEST_COMPANY_' + Date.now(),
          brand_name: 'TEST_BRAND',
          city: 'TEST_CITY',
        });
        results.tests.updateProfile = {
          success: true,
          returnedData: {
            registered_name: testUpdate.registered_name,
            brand_name: testUpdate.brand_name,
            city: testUpdate.city,
          },
        };

        // Test 4: Fetch again to verify persistence
        console.log('🔍 Test 4: Verifying persistence...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        const verifyProfile = await userAccountAPI.getProfile();
        results.tests.verifyPersistence = {
          success: true,
          dataPersisted: verifyProfile.registered_name === testUpdate.registered_name,
          fetchedData: {
            registered_name: verifyProfile.registered_name,
            brand_name: verifyProfile.brand_name,
            city: verifyProfile.city,
          },
        };
      } catch (error) {
        results.tests.updateProfile = {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }

      setDebugInfo(results);
      console.log('🎯 Diagnostic Results:', results);
    } catch (error) {
      console.error('❌ Diagnostic error:', error);
      results.error = error instanceof Error ? error.message : 'Unknown error';
      setDebugInfo(results);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white dark:bg-gray-900 border-2 border-red-500 rounded-lg shadow-xl p-4 max-w-md">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-red-600">🔧 Profile Debug Tool</h3>
        </div>
        
        <button
          onClick={runDiagnostics}
          disabled={isLoading}
          className="w-full px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed mb-3"
        >
          {isLoading ? 'Running Tests...' : 'Run Diagnostics'}
        </button>

        {debugInfo && (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 max-h-96 overflow-auto">
            <pre className="text-xs font-mono whitespace-pre-wrap">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </div>
        )}

        <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
          <p>This tool helps diagnose profile save issues.</p>
          <p className="mt-1 font-semibold text-red-600">Remove this component in production!</p>
        </div>
      </div>
    </div>
  );
}
