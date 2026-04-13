// lib/hooks/usePrintMaster.ts
import { useState, useCallback } from 'react';
import {
  getDeliveryOptions,
  createPosterDetails,
  getPosterDetails,
  updatePosterDetails,
  updateBasicDetails,
  type DeliveryOption,
  type PosterDetailsInput,
  type PrintMasterRecord,
  type BasicDetailsInput,
} from '../api/printMaster';
import { toast } from 'sonner';

// ─── Backward-compat aliases so any other file importing the old names
//     from this hook file still compiles without changes ─────────────────────
export type PosterDetailsRequest  = PosterDetailsInput;
export type PosterDetailsResponse = PrintMasterRecord;
export type BasicDetailsRequest   = BasicDetailsInput;

// ============================================
// DELIVERY OPTIONS HOOK
// ============================================

export function useDeliveryOptions() {
  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeliveryOptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const options = await getDeliveryOptions();
      setDeliveryOptions(options);
      return options;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch delivery options';
      setError(errorMessage);
      toast.error(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    deliveryOptions,
    loading,
    error,
    fetchDeliveryOptions,
  };
}

// ============================================
// POSTER CREATION HOOK
// ============================================

export function useCreatePoster() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PrintMasterRecord | null>(null);

  const createPoster = useCallback(async (posterData: PosterDetailsInput) => {
    setLoading(true);
    setError(null);
    try {
      const response = await createPosterDetails(posterData);
      setData(response);
      // createPosterDetails returns PrintMasterRecord — no .message field,
      // so we always use the fallback string
      toast.success('Poster created successfully!');
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create poster';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    createPoster,
    loading,
    error,
    data,
  };
}

// ============================================
// POSTER FETCH HOOK
// ============================================

export function usePosterDetails(posterId?: string) {
  const [poster, setPoster] = useState<PrintMasterRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // NOTE: getPosterDetails() takes NO arguments — it fetches the current
  // agency's poster record. The posterId / targetId logic from the original
  // hook is preserved here for call-site compatibility, but the actual API
  // call does not forward the id (the backend derives it from the auth token).
  const fetchPoster = useCallback(async (id?: string) => {
    const targetId = id || posterId;
    if (!targetId) {
      setError('No poster ID provided');
      return null;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await getPosterDetails();   // ← no argument
      setPoster(response);
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch poster details';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [posterId]);

  return {
    poster,
    loading,
    error,
    fetchPoster,
  };
}

// ============================================
// POSTER UPDATE HOOK
// ============================================

export function useUpdatePoster() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updatePoster = useCallback(
    async (id: string, posterData: Partial<PosterDetailsInput>) => {
      setLoading(true);
      setError(null);
      try {
        const response = await updatePosterDetails(id, posterData);
        toast.success('Poster updated successfully!');
        return response;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update poster';
        setError(errorMessage);
        toast.error(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    updatePoster,
    loading,
    error,
  };
}

// ============================================
// BASIC DETAILS UPDATE HOOK
// ============================================

export function useUpdateBasicDetails() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateDetails = useCallback(async (detailsData: BasicDetailsInput) => {
    setLoading(true);
    setError(null);
    try {
      const response = await updateBasicDetails(detailsData);
      toast.success('Basic details updated successfully!');
      return response;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update basic details';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    updateDetails,
    loading,
    error,
  };
}

// ============================================
// COMBINED HOOK FOR FULL POSTER MANAGEMENT
// ============================================

export function usePosterManagement() {
  const { createPoster, loading: createLoading, error: createError }           = useCreatePoster();
  const { fetchPoster, loading: fetchLoading, error: fetchError, poster }       = usePosterDetails();
  const { updatePoster, loading: updateLoading, error: updateError }            = useUpdatePoster();
  const { deliveryOptions, fetchDeliveryOptions, loading: deliveryLoading }     = useDeliveryOptions();

  const loading = createLoading || fetchLoading || updateLoading || deliveryLoading;
  const error   = createError   || fetchError   || updateError;

  return {
    // Creation
    createPoster,
    createLoading,
    createError,

    // Fetching
    fetchPoster,
    poster,
    fetchLoading,
    fetchError,

    // Updating
    updatePoster,
    updateLoading,
    updateError,

    // Delivery Options
    deliveryOptions,
    fetchDeliveryOptions,
    deliveryLoading,

    // Combined states
    loading,
    error,
  };
}
