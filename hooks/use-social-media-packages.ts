// hooks/use-social-media-packages.ts

import { useState, useEffect, useCallback } from 'react';
import { Package } from '@/types/package';
import {
  getPackageList,
  createSocialMediaPackage,
  updateSocialMediaPackage,
  deleteSocialMediaPackage,
  Platform,
} from '@/lib/api/social-media';
import {
  transformPackageToPayload,
  transformResponseToPackage,
} from '@/lib/transformers/package-transformer';

const BASE = process.env.NEXT_PUBLIC_DJANGO_BASE_URL || '';

interface UseSocialMediaPackagesReturn {
  packages: Package[];
  platforms: Platform[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  createPackage: (pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updatePackage: (id: string, pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;
}

/**
 * Fetch platform catalogue for the package transformer.
 *
 * The /api/social-media/social-media-ad/ endpoint expects the USER-PLATFORM
 * INSTANCE id (the top-level "id" from social-media-platform results) — NOT
 * the nested socialmedia type id.
 *
 * Confirmed from working Postman payload:
 *   YouTube → "fce59bd3-..." (= up.id, the instance)
 *   Meta    → "6aef6bb5-..." (= up.id, the instance)
 *
 * We deduplicate by socialmedia.code so each platform type appears once,
 * and map platform_code → instance id for the transformer.
 */
async function fetchPlatformCatalogue(token: string): Promise<Platform[]> {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const res = await fetch(`${BASE}/api/social-media/social-media-platform/`, { headers });
  if (!res.ok) throw new Error(`Failed to fetch platform types: ${res.status}`);

  const json = await res.json();
  const userPlatforms: Array<{
    id: string;                                         // INSTANCE id — what API wants
    socialmedia: { id: string; name: string; code: string };
  }> = json?.data?.results ?? [];

  // Deduplicate by socialmedia.code — keep first instance per platform type.
  // Use up.id (instance id) because that is what social-media-ad expects.
  const seen = new Set<string>();
  const unique: Platform[] = [];
  for (const up of userPlatforms) {
    const code = up.socialmedia?.code?.toLowerCase();
    if (code && !seen.has(code)) {
      seen.add(code);
      unique.push({
        id: up.id,                        // ← USER-PLATFORM INSTANCE id (what API wants)
        platform_name: up.socialmedia.name,
        platform_code: up.socialmedia.code,
        extra_fields: {},
      });
    }
  }

  console.log('✅ Platform catalogue (instance IDs):', unique.map(p => `${p.platform_code}:${p.id}`));
  return unique;
}

export function useSocialMediaPackages(): UseSocialMediaPackagesReturn {
  const [packages, setPackages] = useState<Package[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [platformsLoaded, setPlatformsLoaded] = useState(false);

  const getToken = (): string => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('cineartery_auth_token') || '';
    }
    return '';
  };

  const fetchPlatforms = useCallback(async () => {
    try {
      const token = getToken();
      const results = await fetchPlatformCatalogue(token);
      setPlatforms(results);
      setPlatformsLoaded(results.length > 0);
      return results;
    } catch (err) {
      console.error('❌ Error fetching platforms:', err);
      setPlatformsLoaded(false);
      setError(err instanceof Error ? err : new Error('Failed to fetch platforms'));
      return [];
    }
  }, []);

  const fetchPackages = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getPackageList();
      if (response.status && response.data.results) {
        const transformedPackages = response.data.results.map(transformResponseToPackage);
        setPackages(transformedPackages);
      }
    } catch (err) {
      console.error('❌ Error fetching packages:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch packages'));
      setPackages([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const ensurePlatforms = useCallback(async (): Promise<Platform[]> => {
    if (platformsLoaded && platforms.length > 0) return platforms;
    console.log('🔄 Re-fetching platforms before package operation...');
    const fresh = await fetchPlatforms();
    if (!fresh.length) throw new Error('Unable to load platform types. Please refresh and try again.');
    return fresh;
  }, [platforms, platformsLoaded, fetchPlatforms]);

  const createPackage = useCallback(async (pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setIsLoading(true);
      setError(null);
      const availablePlatforms = await ensurePlatforms();
      const payload = transformPackageToPayload(pkg, availablePlatforms);
      console.log('📤 Create payload:', payload);
      const response = await createSocialMediaPackage(payload);
      if (response.status && response.data) {
        const newPackage = transformResponseToPackage(response.data);
        setPackages(prev => [newPackage, ...prev]);
        console.log('✅ Package created:', newPackage.id);
      }
    } catch (err) {
      console.error('❌ Error creating package:', err);
      setError(err instanceof Error ? err : new Error('Failed to create package'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [ensurePlatforms]);

  const updatePackage = useCallback(async (id: string, pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setIsLoading(true);
      setError(null);
      const availablePlatforms = await ensurePlatforms();
      const payload = transformPackageToPayload(pkg, availablePlatforms);
      const response = await updateSocialMediaPackage(id, payload);
      if (response.status && response.data) {
        const updatedPackage = transformResponseToPackage(response.data);
        setPackages(prev => prev.map(p => p.id === id ? updatedPackage : p));
      }
    } catch (err) {
      console.error('❌ Error updating package:', err);
      setError(err instanceof Error ? err : new Error('Failed to update package'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [ensurePlatforms]);

  const deletePackage = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      await deleteSocialMediaPackage(id);
      setPackages(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error('❌ Error deleting package:', err);
      setError(err instanceof Error ? err : new Error('Failed to delete package'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refetch = useCallback(async () => {
    await Promise.all([fetchPlatforms(), fetchPackages()]);
  }, [fetchPlatforms, fetchPackages]);

  useEffect(() => {
    const load = async () => {
      await fetchPlatforms();
      await fetchPackages();
    };
    load();
  }, [fetchPlatforms, fetchPackages]);

  return { packages, platforms, isLoading, error, refetch, createPackage, updatePackage, deletePackage };
}