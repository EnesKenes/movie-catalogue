import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../../components/ui/alert-dialog';
import { useToast } from '../../hooks/use-toast';
import { usePagedData } from '../../hooks/usePagedData';
import { useEntityManagement } from '../../hooks/useEntityManagement';
import apiService from '../../services/api';
import Header from '../../components/Layout/Header';
import { User, Plus, Edit, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from "../../components/Movies/SearchBar.jsx";
import DirectorForm from "../../components/Forms/DirectorForm.jsx";
import { Clapperboard } from "lucide-react";
import Pagination from '../../components/Layout/Pagination';

const DirectorsManager = () => {
  const { toast } = useToast();
  
  // Use custom hooks for pagination and entity management
  const {
    data: directors,
    loading,
    refetch,
    ...pagination
  } = usePagedData(
    (page, size) => apiService.getPagedDirectors(page, size),
    [],
    10
  );

  const {
    isCreateOpen,
    setIsCreateOpen,
    editingEntity: editingDirector,
    setEditingEntity: setEditingDirector,
    filters,
    setFilters,
    applyFilters
  } = useEntityManagement(null, 'Director');

  const [newDirector, setNewDirector] = useState({ name: '' });

  const [searchParams] = useSearchParams();
  
  useEffect(() => {
    if (searchParams.get('create')) {
      setIsCreateOpen(true);
    }
  }, [searchParams]);

  const handleCreateDirector = async (e) => {
    e.preventDefault();
    if (!newDirector.name.trim()) return;

    try {
      await apiService.createDirector(newDirector);
      toast({ title: "Success", description: "Director created successfully" });
      setIsCreateOpen(false);
      setNewDirector({ name: '' });
      refetch();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create director",
      });
    }
  };

  const handleUpdateDirector = async (e) => {
    e.preventDefault();
    if (!editingDirector?.name.trim()) return;
    if (!editingDirector.id) {
      console.error('No director ID found — cannot update!');
      return;
    }

    try {
      await apiService.updateDirector(editingDirector.id, { name: editingDirector.name });
      toast({ title: "Success", description: "Director updated successfully" });
      setEditingDirector(null);
      refetch();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update director",
      });
    }
  };

  const handleDeleteDirector = async (directorId) => {
    try {
      await apiService.deleteDirector(directorId);
      toast({ title: "Success", description: "Director deleted successfully" });
      refetch();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete director"
      });
    }
  };

  const handleNewDirectorChange = (e) => {
    setNewDirector({ ...newDirector, name: e.target.value });
  };

  const handleEditingDirectorChange = (e) => {
    setEditingDirector({ ...editingDirector, name: e.target.value });
  };

  const filteredDirectors = applyFilters(directors);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded animate-pulse"></div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold text-foreground">Directors Manager</h1>
              <p className="text-muted-foreground">Manage all directors in the database</p>
              {pagination && (
                <Badge variant="secondary">
                  {pagination.totalElements ?? 0} directors
                </Badge>
              )}

            </div>
            
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Director
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Director</DialogTitle>
                </DialogHeader>
                <DirectorForm
                  director={newDirector}
                  onChange={handleNewDirectorChange}
                  onSubmit={handleCreateDirector}
                  onCancel={() => setIsCreateOpen(false)}
                  isEditing={false}
                />
              </DialogContent>
            </Dialog>
          </div>

          {/* Pagination Top */}
          {filteredDirectors.length > 0 && (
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
            onSearch={(newFilters) => setFilters(newFilters)}
            onClear={() => setFilters({ searchTerm: '', searchType: 'name' })}
            initialFilters={filters}
          />

          {/* Directors List */}
          <div className="space-y-1">
            {filteredDirectors.map((director) => (
              <Card key={director.id} className="bg-gradient-card border-border pb-2">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-secondary rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-lg font-medium text-foreground">{director.name}</h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <Dialog open={editingDirector?.id === director.id} onOpenChange={(open) =>
                        open ? setEditingDirector({ ...director }) : setEditingDirector(null)
                      }>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>Edit Director</DialogTitle>
                          </DialogHeader>
                          {editingDirector && (
                            <DirectorForm
                              director={editingDirector}
                              onChange={handleEditingDirectorChange}
                              onSubmit={handleUpdateDirector}
                              onCancel={() => setEditingDirector(null)}
                              isEditing={true}
                            />
                          )}
                        </DialogContent>
                      </Dialog>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Director</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{director.name}"? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteDirector(director.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>


          {/* Pagination Bottom */}
          {filteredDirectors.length > 0 && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              fetchMovies={pagination.goToPage}
              pageSize={pagination.pageSize}
              setPageSize={pagination.changePageSize}
            />
          )}

          {filteredDirectors.length === 0 && (
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-12 text-center">
                <Clapperboard className="h-12 w-12 text-muted-foreground mx-auto" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No directors found</h3>
                <p className="text-muted-foreground mb-4">
                  {filters.searchTerm
                    ? 'No directors match your search criteria.'
                    : 'Get started by adding your first director.'}
                </p>
                {!filters.searchTerm && (
                  <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Director
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default DirectorsManager;