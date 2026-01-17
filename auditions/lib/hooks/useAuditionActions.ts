// app/auditions/hooks/useAuditionActions.ts
import { useCallback } from 'react';
import { useAuditions } from './useAuditions';
import { useToast } from '@/hooks/use-toast';

export const useAuditionActions = () => {
  const { createNew, update, delete: deleteAudition } = useAuditions();
  const { toast } = useToast();

  const handleCreate = useCallback(
    async (data: any) => {
      try {
        await createNew(data);
        toast({
          title: 'Success',
          description: 'Audition created successfully',
        });
        return true;
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to create audition',
          variant: 'destructive',
        });
        return false;
      }
    },
    [createNew, toast]
  );

  const handleUpdate = useCallback(
    async (id: string, data: any) => {
      try {
        await update(id, data);
        toast({
          title: 'Success',
          description: 'Audition updated successfully',
        });
        return true;
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to update audition',
          variant: 'destructive',
        });
        return false;
      }
    },
    [update, toast]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteAudition(id);
        toast({
          title: 'Success',
          description: 'Audition deleted successfully',
        });
        return true;
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to delete audition',
          variant: 'destructive',
        });
        return false;
      }
    },
    [deleteAudition, toast]
  );

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
  };
};