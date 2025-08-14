import React, {useCallback, useState} from 'react';
import Header from '../Layout/Header';
import Pagination from "../Layout/Pagination";
import MovieGrid from './MovieGrid';
import {useAuth} from '../../contexts/AuthContext';
import {usePagedData} from '../../hooks/usePagedData';
import apiService from '../../services/api';

const UserMoviesPage = ({
                          listType, icon: Icon, title, description, emptyTitle, emptyDescription
                          , emptyButtonText, emptyButtonHref, gradientFrom, gradientTo
                        }) => {

  const {user} = useAuth();
  const [userLists, setUserLists] = useState([]);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    searchTerm: '',
    searchType: 'title',
    genre: '',
    year: '',
  });

  // Use custom hook for pagination with user list data
  const {
    data: movies,
    loading,
    refetch,
    ...pagination
  } = usePagedData(
    useCallback(async (page, size) => {
      if (!user) return [];

      try {
        // Fetch paginated list from API
        const [mainList, otherList] = await Promise.all([
          apiService.getUserList(user.id || 1, listType, page, size).catch(() => []),
          apiService.getUserList(user.id || 1, listType === 'WATCHLIST' ? 'FAVORITE' : 'WATCHLIST').catch(() => [])
        ]);

        const combinedLists = [
          ...(Array.isArray(mainList) ? mainList.map(movie => ({movieId: movie.id, listType})) : []),
          ...(Array.isArray(otherList) ? otherList.map(movie => ({
            movieId: movie.id,
            listType: listType === 'WATCHLIST' ? 'FAVORITE' : 'WATCHLIST'
          })) : [])
        ];

        setUserLists(combinedLists);

        let filtered = Array.isArray(mainList) ? mainList : [];
        if (filters.searchTerm) {
          const term = filters.searchTerm.toLowerCase();
          filtered = filtered.filter(movie => {
            if (filters.searchType === 'title' && !movie.title.toLowerCase().includes(term)) return false;
            if (filters.searchType === 'genre' && !movie.genre.toLowerCase().includes(term)) return false;
            if (filters.searchType === 'director' && !(movie.directorDTO?.name || '').toLowerCase().includes(term)) return false;
            if (filters.searchType === 'year' && movie.year?.toString() !== term) return false;
            return true;
          });
        }
        if (filters.genre) filtered = filtered.filter(movie => movie.genre.toLowerCase().includes(filters.genre.toLowerCase()));
        if (filters.year) filtered = filtered.filter(movie => movie.year?.toString() === filters.year.toString());

        return {
          content: filtered,
          totalElements: mainList.totalCount || filtered.length
        };
      } catch (err) {
        console.error(`Failed to fetch ${listType.toLowerCase()}:`, err);
        setError(err.message || `Failed to load your ${listType.toLowerCase()}.`);
        return [];
      }
    }, [user, listType, filters]),
    [user, listType, filters],
    10
  );

  const handleListUpdate = () => refetch();
  const handleSearch = (newFilters) => {
    setFilters(newFilters);
    // Trigger refetch by updating dependencies
  };
  const handleClearSearch = () => {
    const cleared = {searchTerm: '', searchType: 'title', genre: '', year: ''};
    setFilters(cleared);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header/>
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <h1 className="flex items-center justify-center gap-3 text-4xl font-bold">
              <div className={`p-2 rounded-full bg-gradient-to-r ${gradientFrom} ${gradientTo} shadow-lg`}>
                <Icon className="h-8 w-8 text-white"/>
              </div>
              <span className="bg-clip-text text-transparent bg-gradient-to-r">{title}</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">{description}</p>
            {movies.length > 0 && (
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Icon className="h-4 w-4"/>
                <span>{movies.length} movie{movies.length !== 1 ? 's' : ''}</span>
              </div>
            )}
          </div>

          {movies.length > 0 && (
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              fetchMovies={pagination.goToPage}
              pageSize={pagination.pageSize}
              setPageSize={pagination.changePageSize}
            />
          )}

          <MovieGrid
            movies={movies}
            loading={loading}
            error={error}
            emptyIcon={Icon}
            emptyTitle={emptyTitle}
            emptyDescription={emptyDescription}
            emptyButtonText={emptyButtonText}
            emptyButtonHref={emptyButtonHref}
            showSearch={true}
            initialFilters={filters}
            onSearch={handleSearch}
            onClear={handleClearSearch}
            userLists={userLists}
            handleListUpdate={handleListUpdate}
          />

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

export default UserMoviesPage;
