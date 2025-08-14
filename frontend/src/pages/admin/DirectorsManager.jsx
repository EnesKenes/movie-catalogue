import React, { useCallback, useEffect, useState } from 'react';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '../../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '../../components/ui/alert-dialog';
import { useToast } from '../../hooks/use-toast';
import { usePagedData } from '../../hooks/usePagedData';
import { useEntityManagement } from '../../hooks/useEntityManagement';
import apiService from '../../services/api';
import Header from '../../components/Layout/Header';
import { Clapperboard, Edit, Loader2, Plus, Trash2, User } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../../components/Movies/SearchBar.jsx';
import DirectorForm from '../../components/Forms/DirectorForm.jsx';
import Pagination from '../../components/Layout/Pagination';

const DirectorsManager = () => {
  const { toast } = useToast();

  // UI filters (kept for SearchBar state/display)
  const {
    isCreateOpen,
    setIsCreateOpen,
    editingEntity: editingDirector,
    setEditingEntity: setEditingDirector,
    filters,
    setFilters
  } = useEntityManagement(null, 'Director');

  // 🔎 The actual query used for backend fetching (decoupled from filters to avoid double-submit)
  const [searchQuery, setSearchQuery] = useState('');

  // Backend-powered pagination + search; depends on searchQuery
  const fetchDirectorsPaged = useCallback(
    (page, size) => {
      const term = (searchQuery || '').trim();
      return term
        ? apiService.searchDirectorsByName(term, page, size)
        : apiService.getPagedDirectors(page, size);
    },
    [searchQuery]
  );

  const {
    data: directors,
    loading,
    refetch,
    ...pagination
  } = usePagedData(fetchDirectorsPaged, [], 10);

  const [newDirector, setNewDirector] = useState({ name: '' });
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('create')) setIsCreateOpen(true);
  }, [searchParams, setIsCreateOpen]);

  // When the search query changes (user submits), jump to page 0 to get correct totals/pages
  useEffect(() => {
    if (pagination.goToPage) pagination.goToPage(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const handleCreateDirector = async (e) => {
    e.preventDefault();
    if (!newDirector.name.trim()) return;

    try {
      await apiService.createDirector(newDirector);
      toast({ title: 'Success', description: 'Director created successfully' });
      setIsCreateOpen(false);
      setNewDirector({ name: '' });
      refetch();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to create director'
      });
    }
  };

  const handleUpdateDirector = async (e) => {
    e.preventDefault();
    if (!editingDirector?.name?.trim()) return;
    if (!editingDirector?.id) {
      console.error('No director ID found — cannot update!');
      return;
    }

    try {
      await apiService.updateDirector(editingDirector.id, { name: editingDirector.name });
      toast({ title: 'Success', description: 'Director updated successfully' });
      setEditingDirector(null);
      refetch();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update director'
      });
    }
  };

  const handleDeleteDirector = async (id) => {
    try {
      await apiService.deleteDirector(id);
      toast({ title: 'Success', description: 'Director deleted successfully' });
      refetch();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to delete director'
      });
    }
  };

  const handleNewDirectorChange = (e) => setNewDirector({ ...newDirector, name: e.target.value });
  const handleEditingDirectorChange = (e) => setEditingDirector({ ...editingDirector, name: e.target.value });

  // Render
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
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">{pagination.totalElements ?? 0} directors</Badge>
                  {/* Subtle fetching indicator so only the list feels like it updates */}
                  {loading && (
                    <span className="inline-flex items-center text-sm text-muted-foreground">
                      <Loader2 className="mr-1 h-4 w-4 animate-spin" /> Updating…
                    </span>
                  )}
                </div>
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
          {directors.length > 0 && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              fetchMovies={pagination.goToPage} // prop name kept for compatibility
              pageSize={pagination.pageSize}
              setPageSize={pagination.changePageSize}
            />
          )}

          {/* Search Bar */}
          <SearchBar
            onSearch={(newFilters) => {
              const term = (newFilters?.searchTerm || '').trim();
              setFilters({ ...newFilters, searchType: 'name' }); // keep UI state
              setSearchQuery(term); // submit query -> triggers effect to goToPage(0)
            }}
            onClear={() => {
              setFilters({ searchTerm: '', searchType: 'name' });
              setSearchQuery('');
            }}
            initialFilters={{ ...filters, searchType: 'name' }}
          />

          {/* Directors List */}
          <div className="space-y-1 min-h-[200px]">
            {/* Initial load skeleton only in the list area */}
            {loading && directors.length === 0 && (
              <div className="space-y-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-24 bg-muted rounded animate-pulse" />
                ))}
              </div>
            )}

            {!loading && directors.length === 0 && (
              <Card className="bg-gradient-card border-border">
                <CardContent className="p-12 text-center">
                  <Clapperboard className="h-12 w-12 text-muted-foreground mx-auto" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No directors found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? 'No directors match your search criteria.'
                      : 'Get started by adding your first director.'}
                  </p>
                  {!searchQuery && (
                    <Button onClick={() => setIsCreateOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Director
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}

            {directors.map((director) => (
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
                      <Dialog
                        open={editingDirector?.id === director.id}
                        onOpenChange={(open) => (open ? setEditingDirector({ ...director }) : setEditingDirector(null))}
                      >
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
          {directors.length > 0 && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              fetchMovies={pagination.goToPage}
              pageSize={pagination.pageSize}
              setPageSize={pagination.changePageSize}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default DirectorsManager;
