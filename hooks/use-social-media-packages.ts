// hooks/use-social-media-packages.ts

import { useState, useEffect, useCallback } from 'react';
import { Package } from '@/types/package';
import {
  getPlatformList,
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

export function useSocialMediaPackages(): UseSocialMediaPackagesReturn {
  const [packages, setPackages] = useState<Package[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Fetch platforms
  const fetchPlatforms = useCallback(async () => {
    try {
      const response = await getPlatformList();
      
      if (response.status && response.data.results) {
        setPlatforms(response.data.results);
        console.log('✅ Platforms loaded:', response.data.results.length);
      }
    } catch (err) {
      console.error('❌ Error fetching platforms:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch platforms'));
    }
  }, []);

  // Fetch packages
  const fetchPackages = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await getPackageList();

      if (response.status && response.data.results) {
        const transformedPackages = response.data.results.map(transformResponseToPackage);
        setPackages(transformedPackages);
        console.log('✅ Packages loaded:', transformedPackages.length);
      }
    } catch (err) {
      console.error('❌ Error fetching packages:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch packages'));
      setPackages([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create package
  const createPackage = useCallback(
    async (pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        setIsLoading(true);
        setError(null);

        if (platforms.length === 0) {
          throw new Error('Platforms not loaded. Please try again.');
        }

        const payload = transformPackageToPayload(pkg, platforms);
        const response = await createSocialMediaPackage(payload);

        if (response.status && response.data) {
          const newPackage = transformResponseToPackage(response.data);
          setPackages((prev) => [newPackage, ...prev]);
          console.log('✅ Package created:', newPackage.id);
        }
      } catch (err) {
        console.error('❌ Error creating package:', err);
        setError(err instanceof Error ? err : new Error('Failed to create package'));
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [platforms]
  );

  // Update package
  const updatePackage = useCallback(
    async (id: string, pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        setIsLoading(true);
        setError(null);

        if (platforms.length === 0) {
          throw new Error('Platforms not loaded. Please try again.');
        }

        const payload = transformPackageToPayload(pkg, platforms);
        const response = await updateSocialMediaPackage(id, payload);

        if (response.status && response.data) {
          const updatedPackage = transformResponseToPackage(response.data);
          setPackages((prev) =>
            prev.map((p) => (p.id === id ? updatedPackage : p))
          );
          console.log('✅ Package updated:', id);
        }
      } catch (err) {
        console.error('❌ Error updating package:', err);
        setError(err instanceof Error ? err : new Error('Failed to update package'));
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [platforms]
  );

  // Delete package
  const deletePackage = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);

      await deleteSocialMediaPackage(id);
      setPackages((prev) => prev.filter((p) => p.id !== id));
      console.log('✅ Package deleted:', id);
    } catch (err) {
      console.error('❌ Error deleting package:', err);
      setError(err instanceof Error ? err : new Error('Failed to delete package'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Refetch data
  const refetch = useCallback(async () => {
    await Promise.all([fetchPlatforms(), fetchPackages()]);
  }, [fetchPlatforms, fetchPackages]);

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      await fetchPlatforms();
      await fetchPackages();
    };

    loadData();
  }, [fetchPlatforms, fetchPackages]);

  return {
    packages,
    platforms,
    isLoading,
    error,
    refetch,
    createPackage,
    updatePackage,
    deletePackage,
  };
}