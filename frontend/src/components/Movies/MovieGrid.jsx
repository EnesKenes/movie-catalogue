import React, { useState } from 'react';
import MovieCard from './MovieCard';
import { Alert, AlertDescription } from '../ui/alert';
import { Skeleton } from '../ui/skeleton';
import SearchBar from './SearchBar';

const MovieGrid = ({
                     movies,
                     directors = [],
                     loading,
                     error,
                     emptyIcon: EmptyIcon,
                     emptyTitle,
                     emptyDescription,
                     userLists,
                     handleListUpdate,
                     showSearch = false,
                     onSearch,
                     onClear,
                     initialFilters = {},
                     onEdit,
                     onDelete,
                   }) => {
  const [currentFilters, setCurrentFilters] = useState(initialFilters);

  const handleSearchInternal = (filters) => {
    setCurrentFilters(filters);
    if (onSearch) onSearch(filters);
  };

  const handleClearInternal = () => {
    setCurrentFilters({});
    if (onClear) onClear();
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      {showSearch && (
        <div className="max-w-4xl py-2 mx-auto">
          <SearchBar
            onSearch={handleSearchInternal}
            onClear={handleClearInternal}
            initialFilters={currentFilters}
            showFilters
          />
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="space-y-3">
              <Skeleton className="aspect-[2/3] w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Empty State */}
      {!loading && !error && movies.length === 0 && (
        <div className="text-center py-12">
          {EmptyIcon && <EmptyIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />}
          <h3 className="text-lg font-semibold mb-2">{emptyTitle}</h3>
          <p className="text-muted-foreground">{emptyDescription}</p>
        </div>
      )}

      {/* Movies Grid */}
      {!loading && !error && movies.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {movies.map((movie) => (
            <MovieCard
              directors={directors}
              key={movie.id}
              movie={movie}
              userLists={userLists}
              onListUpdate={handleListUpdate}
              onEdit={onEdit}      // optional, for admin
              onDelete={onDelete}  // optional, for admin
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MovieGrid;
