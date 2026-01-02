// components/workspace/social-media/PlatformDebugger.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { getPlatformList, Platform } from '@/lib/api/social-media';

export function PlatformDebugger() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawResponse, setRawResponse] = useState<any>(null);

  const testPlatformAPI = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Testing Platform API...');
      const response = await getPlatformList();
      
      console.log('📦 Full API Response:', response);
      setRawResponse(response);
      
      if (response.status && response.data?.results) {
        setPlatforms(response.data.results);
        console.log('✅ Platforms:', response.data.results);
      } else {
        setError('Invalid response structure');
        console.error('❌ Invalid response:', response);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      console.error('❌ API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-card border border-border rounded-lg shadow-lg p-4 z-50">
      <h3 className="font-bold mb-3">Platform API Debugger</h3>
      
      <Button 
        onClick={testPlatformAPI} 
        disabled={loading}
        className="w-full mb-3"
      >
        {loading ? 'Testing...' : 'Test Platform API'}
      </Button>

      {error && (
        <Alert variant="destructive" className="mb-3">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {platforms.length > 0 && (
        <div className="space-y-2">
          <p className="font-medium">Loaded Platforms: {platforms.length}</p>
          {platforms.map((platform) => (
            <div key={platform.id} className="flex items-center justify-between p-2 bg-muted rounded">
              <div>
                <p className="text-sm font-medium">{platform.platform_name}</p>
                <p className="text-xs text-muted-foreground">ID: {platform.id}</p>
              </div>
              <Badge variant={platform.is_active ? 'default' : 'secondary'}>
                {platform.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          ))}
        </div>
      )}

      {rawResponse && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium">Raw Response</summary>
          <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-auto max-h-40">
            {JSON.stringify(rawResponse, null, 2)}
          </pre>
        </details>
      )}
    </div>
  );
}