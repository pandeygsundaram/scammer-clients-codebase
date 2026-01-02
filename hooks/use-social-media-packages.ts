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
  const [platformsLoaded, setPlatformsLoaded] = useState(false);

  // Fetch platforms
  const fetchPlatforms = useCallback(async () => {
    try {
      console.log('🔄 Fetching platforms...');
      const response = await getPlatformList();
      
      console.log('📦 Platform API Response:', response);
      
      if (response.status && response.data.results) {
        setPlatforms(response.data.results);
        setPlatformsLoaded(true);
        console.log('✅ Platforms loaded:', response.data.results.length, response.data.results);
        return response.data.results;
      } else {
        console.warn('⚠️ Platform response invalid:', response);
        setPlatformsLoaded(false);
        return [];
      }
    } catch (err) {
      console.error('❌ Error fetching platforms:', err);
      setPlatformsLoaded(false);
      setError(err instanceof Error ? err : new Error('Failed to fetch platforms'));
      return [];
    }
  }, []);

  // Fetch packages
  const fetchPackages = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('🔄 Fetching packages...');
      const response = await getPackageList();
      
      console.log('📦 Package API Response:', response);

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
        console.log('🔄 Creating package...', pkg);
        console.log('📊 Current platforms state:', platforms);
        console.log('📊 Platforms loaded:', platformsLoaded);
        
        setIsLoading(true);
        setError(null);

        // Check if platforms are loaded
        if (!platformsLoaded || platforms.length === 0) {
          console.error('❌ Platforms not loaded, attempting to fetch...');
          
          // Try to fetch platforms again
          const fetchedPlatforms = await fetchPlatforms();
          
          if (!fetchedPlatforms || fetchedPlatforms.length === 0) {
            throw new Error('Unable to load platforms. Please refresh the page and try again.');
          }
          
          console.log('✅ Platforms fetched successfully:', fetchedPlatforms);
          
          // Use the freshly fetched platforms
          const payload = transformPackageToPayload(pkg, fetchedPlatforms);
          console.log('📤 Sending payload:', payload);
          
          const response = await createSocialMediaPackage(payload);

          if (response.status && response.data) {
            const newPackage = transformResponseToPackage(response.data);
            setPackages((prev) => [newPackage, ...prev]);
            console.log('✅ Package created:', newPackage.id);
          }
        } else {
          // Platforms already loaded, proceed normally
          const payload = transformPackageToPayload(pkg, platforms);
          console.log('📤 Sending payload:', payload);
          
          const response = await createSocialMediaPackage(payload);

          if (response.status && response.data) {
            const newPackage = transformResponseToPackage(response.data);
            setPackages((prev) => [newPackage, ...prev]);
            console.log('✅ Package created:', newPackage.id);
          }
        }
      } catch (err) {
        console.error('❌ Error creating package:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to create package';
        setError(err instanceof Error ? err : new Error(errorMessage));
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [platforms, platformsLoaded, fetchPlatforms]
  );

  // Update package
  const updatePackage = useCallback(
    async (id: string, pkg: Omit<Package, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        console.log('🔄 Updating package:', id);
        setIsLoading(true);
        setError(null);

        // Check if platforms are loaded
        if (!platformsLoaded || platforms.length === 0) {
          console.error('❌ Platforms not loaded, attempting to fetch...');
          
          const fetchedPlatforms = await fetchPlatforms();
          
          if (!fetchedPlatforms || fetchedPlatforms.length === 0) {
            throw new Error('Unable to load platforms. Please refresh the page and try again.');
          }
          
          const payload = transformPackageToPayload(pkg, fetchedPlatforms);
          const response = await updateSocialMediaPackage(id, payload);

          if (response.status && response.data) {
            const updatedPackage = transformResponseToPackage(response.data);
            setPackages((prev) =>
              prev.map((p) => (p.id === id ? updatedPackage : p))
            );
            console.log('✅ Package updated:', id);
          }
        } else {
          const payload = transformPackageToPayload(pkg, platforms);
          const response = await updateSocialMediaPackage(id, payload);

          if (response.status && response.data) {
            const updatedPackage = transformResponseToPackage(response.data);
            setPackages((prev) =>
              prev.map((p) => (p.id === id ? updatedPackage : p))
            );
            console.log('✅ Package updated:', id);
          }
        }
      } catch (err) {
        console.error('❌ Error updating package:', err);
        setError(err instanceof Error ? err : new Error('Failed to update package'));
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [platforms, platformsLoaded, fetchPlatforms]
  );

  // Delete package
  const deletePackage = useCallback(async (id: string) => {
    try {
      console.log('🔄 Deleting package:', id);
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
    console.log('🔄 Refetching all data...');
    await Promise.all([fetchPlatforms(), fetchPackages()]);
  }, [fetchPlatforms, fetchPackages]);

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      console.log('🚀 Initial data load...');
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