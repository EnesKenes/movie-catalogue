import React, {useCallback, useEffect, useState} from 'react';
import {Card, CardContent} from '../../components/ui/card';
import {Button} from '../../components/ui/button';
import {Badge} from '../../components/ui/badge';

import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from '../../components/ui/dialog';
import {useToast} from '../../hooks/use-toast';
import apiService from '../../services/api';
import Header from '../../components/Layout/Header';
import {Film, Plus} from 'lucide-react';
import {useSearchParams} from 'react-router-dom';
import FormData from 'form-data'
import MovieForm from "../../components/Forms/MovieForm";
import SearchBar from "../../components/Movies/SearchBar";
import Pagination from "../../components/Layout/Pagination";
import MovieGrid from "../../components/Movies/MovieGrid";
import {usePagedData} from "../../hooks/usePagedData";
import {useEntityManagement} from "../../hooks/useEntityManagement";

const MoviesManager = () => {
  const {toast} = useToast();

  // custom hooks for pagination and entity management
  const [filters, setFilters] = useState({searchTerm: '', searchType: 'title', genre: '', year: ''});

  const fetchMoviesPaged = useCallback(
    (page, size) => {
      const {searchTerm, searchType, genre, year} = filters;

      if (searchTerm.trim()) {
        switch (searchType) {
          case 'title':
            return apiService.searchMoviesByTitle(searchTerm, page, size);
          case 'director':
            return apiService.searchMoviesByDirector(searchTerm, page, size);
          case 'year':
            return apiService.searchMoviesByYear(searchTerm, page, size);
          case 'genre':
            return apiService.searchMoviesByGenre(searchTerm, page, size);
          default:
            break;
        }
      }

      if (year) return apiService.searchMoviesByYear(year, page, size);
      if (genre) return apiService.searchMoviesByGenre(genre, page, size);

      return apiService.getPagedMovies(page, size);
    },
    [filters]
  );

  const {
    data: movies,
    loading,
    refetch: fetchMovies,
    ...pagination
  } = usePagedData(fetchMoviesPaged, [], 10);

  const {
    isCreateOpen,
    setIsCreateOpen,
    editingEntity: editingMovie,
    setEditingEntity: setEditingMovie,
  } = useEntityManagement(null, 'Movie');

  const [directors, setDirectors] = useState([]);

  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (pagination.goToPage) {
      pagination.goToPage(0); // always fetch fresh data when filters change
    }
  }, [filters]);

  useEffect(() => {
    fetchDirectors();
  }, []);

  // This should fetch all directors, may need to add an endpoint for that
  const fetchDirectors = async () => {
    try {
      const response = await apiService.getPagedDirectors(0, 1000);
      setDirectors(response.content || []);
    } catch (error) {
      console.error('Failed to fetch directors:', error);
    }
  };

  const movieData = (form) => {
    const selectedDirector = directors.find(d => String(d.id) === String(form.directorId));

    const payload = {
      title: form.title,
      genre: form.genre,
      year: Number(form.year),
      description: form.description,
      ...(selectedDirector && {directorDTO: {id: Number(selectedDirector.id), name: selectedDirector.name}}),
    };

    const formData = new FormData();
    formData.append("movie", new Blob([JSON.stringify(payload)], {type: "application/json"}));
    if (form.imageFile) formData.append("image", form.imageFile);
    return formData;
  };

  const handleDeleteMovie = async (id) => {
    try {
      await apiService.deleteMovie(id);
      toast({title: "Success", description: "Movie deleted successfully"});
      fetchMovies();
    } catch (error) {
      toast({variant: "destructive", title: "Error", description: error.message || "Failed to delete movie"});
    }
  };

  const handleEditingMovieChange = (form) => {
    setEditingMovie({...editingMovie, ...form});
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header/>
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            {Array.from({length: 6}).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header/>
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold text-foreground">Movies Manager</h1>
              <p className="text-muted-foreground">Manage all movies in the database</p>
              <Badge variant="secondary">{pagination.totalElements ?? 0} movies</Badge>
            </div>

            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2"/>
                  Add Movie
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Movie</DialogTitle>
                </DialogHeader>
                <MovieForm
                  directors={directors}
                  initialData={{}}
                  isEditing={false}
                  onSubmit={async (form) => {
                    try {
                      await apiService.createMovie(movieData(form));
                      toast({title: "Movie created successfully"});
                      setIsCreateOpen(false);
                      fetchMovies();
                    } catch (error) {
                      toast({
                        variant: "destructive",
                        title: "Error creating movie",
                        description: error.message || "Unknown error",
                      });
                    }
                  }}
                  onCancel={() => setIsCreateOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          {/* Pagination Top */}
          {movies.length > 0 && (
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
            onClear={() => setFilters({searchTerm: '', searchType: 'title', genre: '', year: ''})}
            initialFilters={filters}
            showFilters
          />

          {/* Movies List */}
          <MovieGrid
            movies={movies}
            loading={loading}
            handleListUpdate={fetchMovies}
            onEdit={(movie) => setEditingMovie(movie)}
            onDelete={handleDeleteMovie}
          />

          {/* Edit Movie Dialog */}
          {editingMovie && (
            <Dialog open={!!editingMovie} onOpenChange={(open) => !open && setEditingMovie(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Movie</DialogTitle>
                </DialogHeader>
                <MovieForm
                  directors={directors}
                  initialData={editingMovie}
                  isEditing={true}
                  onSubmit={async (form) => {
                    try {
                      await apiService.updateMovie(editingMovie.id, movieData(form));
                      toast({title: "Movie updated successfully"});
                      setEditingMovie(null);
                      fetchMovies();
                    } catch (error) {
                      toast({
                        variant: "destructive",
                        title: "Error updating movie",
                        description: error.message || "Unknown error",
                      });
                    }
                  }}
                  onCancel={() => setEditingMovie(null)}
                  onChange={handleEditingMovieChange}
                />
              </DialogContent>
            </Dialog>
          )}

          {movies.length === 0 && (
            <Card className="bg-gradient-card border-border">
              <CardContent className="p-12 text-center">
                <Film className="h-12 w-12 text-muted-foreground mx-auto"/>
                <h3 className="text-lg font-semibold text-foreground mb-2">No movies found</h3>
                <p className="text-muted-foreground mb-4">
                  {filters.searchTerm
                    ? 'No movies match your search criteria.'
                    : 'Get started by adding your first movie.'}
                </p>
                {!filters.searchTerm && (
                  <Button onClick={() => setIsCreateOpen(true)}>
                    <Plus className="h-4 w-4 mr-2"/>
                    Add Movie
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Pagination Bottom */}
          {movies.length > 0 && (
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

export default MoviesManager;