import React, { useCallback, useEffect, useState } from 'react';
import { Button } from '../../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '../../components/ui/dialog';
import { useToast } from '../../hooks/use-toast';
import { usePagedData } from '../../hooks/usePagedData';
import { useEntityManagement } from '../../hooks/useEntityManagement';
import apiService from '../../services/api';
import { Clapperboard, Plus } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../../components/Movies/SearchBar.jsx';
import DirectorForm from '../../components/Forms/DirectorForm.jsx';
import Pagination from '../../components/Layout/Pagination';
import EntityManagerLayout from "../../components/ui/EntityManagerLayout";
import EmptyStateCard from "../../components/ui/EmptyStateCard";
import {useEntityCrudHandlers} from "../../components/utils/useEntityCrudHandlers";
import DirectorListItem from "../../components/utils/DirectorListItem";

const DirectorsManager = () => {
  const { toast } = useToast();
  const {
    isCreateOpen,
    setIsCreateOpen,
    editingEntity: editingDirector,
    setEditingEntity: setEditingDirector,
    filters,
    setFilters,
  } = useEntityManagement(null, "Director");

  const [searchQuery, setSearchQuery] = useState("");
  const fetchDirectorsPaged = useCallback(
    (page, size) =>
      searchQuery.trim()
        ? apiService.searchDirectorsByName(searchQuery, page, size)
        : apiService.getPagedDirectors(page, size),
    [searchQuery]
  );

  const { data: directors, loading, refetch, ...pagination } = usePagedData(
    fetchDirectorsPaged,
    [],
    10
  );

  const [newDirector, setNewDirector] = useState({ name: "" });
  const [searchParams] = useSearchParams();
  const { handleApiCall } = useEntityCrudHandlers(toast, refetch);

  useEffect(() => {
    if (searchParams.get("create")) setIsCreateOpen(true);
  }, [searchParams, setIsCreateOpen]);

  useEffect(() => {
    if (pagination.goToPage) pagination.goToPage(0);
  }, [searchQuery]);

  // CRUD Handlers
  const handleCreateDirector = (e) =>
    handleApiCall(
      async () => {
        e.preventDefault();
        if (!newDirector.name.trim()) return;
        await apiService.createDirector(newDirector);
        setIsCreateOpen(false);
        setNewDirector({ name: "" });
      },
      "Director created successfully",
      "Failed to create director"
    );

  const handleUpdateDirector = (e) =>
    handleApiCall(
      async () => {
        e.preventDefault();
        if (!editingDirector?.id || !editingDirector?.name?.trim()) return;
        await apiService.updateDirector(editingDirector.id, {
          name: editingDirector.name,
        });
        setEditingDirector(null);
      },
      "Director updated successfully",
      "Failed to update director"
    );

  const handleDeleteDirector = (id) =>
    handleApiCall(
      () => apiService.deleteDirector(id),
      "Director deleted successfully",
      "Failed to delete director"
    );

  return (
    <EntityManagerLayout
      title="Directors Manager"
      subtitle="Manage all directors in the database"
      entityCount={`${pagination.totalElements ?? 0} directors`}
      loading={loading}
      headerActions={
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" /> Add Director
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Director</DialogTitle>
            </DialogHeader>
            <DirectorForm
              director={newDirector}
              onChange={(e) =>
                setNewDirector({ ...newDirector, name: e.target.value })
              }
              onSubmit={handleCreateDirector}
              onCancel={() => setIsCreateOpen(false)}
              isEditing={false}
            />
          </DialogContent>
        </Dialog>
      }
    >
      {/* Pagination Top */}
      {directors.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          fetchMovies={pagination.goToPage}
          pageSize={pagination.pageSize}
          setPageSize={pagination.changePageSize}
        />
      )}

      {/* Search Bar */}
      <SearchBar
        onSearch={(newFilters) => {
          setFilters({ ...newFilters, searchType: "name" });
          setSearchQuery((newFilters?.searchTerm || "").trim());
        }}
        onClear={() => {
          setFilters({ searchTerm: "", searchType: "name" });
          setSearchQuery("");
        }}
        initialFilters={{ ...filters, searchType: "name" }}
      />

      {/* Directors List */}
      <div className="space-y-1 min-h-[200px]">
        {loading && directors.length === 0 && (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded animate-pulse" />
            ))}
          </div>
        )}

        {!loading && directors.length === 0 && (
          <EmptyStateCard
            icon={Clapperboard}
            title="No directors found"
            description={
              searchQuery
                ? "No directors match your search criteria."
                : "Get started by adding your first director."
            }
            action={
              !searchQuery && (
                <Button onClick={() => setIsCreateOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" /> Add Director
                </Button>
              )
            }
          />
        )}

        {directors.map((director) => (
          <DirectorListItem
            key={director.id}
            director={director}
            editingDirector={editingDirector}
            setEditingDirector={setEditingDirector}
            handleUpdateDirector={handleUpdateDirector}
            handleDeleteDirector={handleDeleteDirector}
          />
        ))}
      </div>

      {/* Pagination Bottom */}
      {directors.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          fetchMovies={pagination.goToPage}
          pageSize={pagination.pageSize}
          setPageSize={pagination.changePageSize}
        />
      )}
    </EntityManagerLayout>
  );
};

export default DirectorsManager;
