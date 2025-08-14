import { useState } from 'react';
import { useToast } from './use-toast';

export const useEntityManagement = (apiService, entityName) => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEntity, setEditingEntity] = useState(null);
  const [filters, setFilters] = useState({
    searchTerm: '',
    searchType: 'title',
    genre: '',
    year: ''
  });

  const { toast } = useToast();

  const showSuccessToast = (message) => {
    toast({ title: "Success", description: message });
  };

  const showErrorToast = (message) => {
    toast({
      variant: "destructive",
      title: "Error",
      description: message
    });
  };

  const handleCreate = async (entityData, onSuccess) => {
    try {
      await apiService.create(entityData);
      showSuccessToast(`${entityName} created successfully`);
      setIsCreateOpen(false);
      onSuccess?.();
    } catch (error) {
      showErrorToast(error.message || `Failed to create ${entityName.toLowerCase()}`);
    }
  };

  const handleUpdate = async (entityId, entityData, onSuccess) => {
    try {
      await apiService.update(entityId, entityData);
      showSuccessToast(`${entityName} updated successfully`);
      setEditingEntity(null);
      onSuccess?.();
    } catch (error) {
      showErrorToast(error.message || `Failed to update ${entityName.toLowerCase()}`);
    }
  };

  const handleDelete = async (entityId, onSuccess) => {
    try {
      await apiService.delete(entityId);
      showSuccessToast(`${entityName} deleted successfully`);
      onSuccess?.();
    } catch (error) {
      showErrorToast(error.message || `Failed to delete ${entityName.toLowerCase()}`);
    }
  };

  const applyFilters = (items) => {
    return items.filter(item => {
      const term = filters.searchTerm.toLowerCase();
      if (!term) return true;

      switch (filters.searchType) {
        case 'title':
          return item.title?.toLowerCase().includes(term) || item.name?.toLowerCase().includes(term);
        case 'username':
          return item.username?.toLowerCase().includes(term);
        case 'name':
          return item.name?.toLowerCase().includes(term);
        case 'genre':
          return item.genre?.toLowerCase().includes(term);
        case 'role':
          return item.roles?.some(role => role.name.toLowerCase().includes(term));
        case 'director':
          return item.directorDTO?.name?.toLowerCase().includes(term);
        case 'year':
          return item.year?.toString() === term;
        default:
          return true;
      }
    });
  };

  return {
    isCreateOpen,
    setIsCreateOpen,
    editingEntity,
    setEditingEntity,
    filters,
    setFilters,
    handleCreate,
    handleUpdate,
    handleDelete,
    applyFilters,
    showSuccessToast,
    showErrorToast
  };
};