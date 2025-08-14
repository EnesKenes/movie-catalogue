import React, {useEffect, useState} from 'react';
import Header from "../components/Layout/Header.jsx";
import {Film} from 'lucide-react';
import Pagination from "../components/Layout/Pagination";
import apiService from "../services/api";
import MovieGrid from "../components/Movies/MovieGrid";
import {useAuth} from "../contexts/AuthContext";

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(10); // default 10 items per page

  const {user} = useAuth();
  const [userLists, setUserLists] = useState([]);

  const [filters, setFilters] = useState({
    searchTerm: '',
    searchType: 'title',
    genre: '',
    year: '',
  });

  useEffect(() => {
    fetchMovies();
    fetchUserLists();
  }, [user, pageSize]);

  const getMoviesFromAPI = async (filters, pageNumber) => {
    const {searchTerm, searchType, genre, year} = filters;

    if (searchTerm) {
      switch (searchType) {
        case 'title':
          return apiService.searchMoviesByTitle(searchTerm, pageNumber, pageSize);
        case 'director':
          return apiService.searchMoviesByDirector(searchTerm, pageNumber, pageSize);
        case 'year':
          return apiService.searchMoviesByYear(searchTerm, pageNumber, pageSize);
        case 'genre':
          return apiService.searchMoviesByGenre(searchTerm, pageNumber, pageSize);
        default:
          return apiService.getPagedMovies(pageNumber, pageSize);
      }
    }
    if (year) return apiService.searchMoviesByYear(year, pageNumber, pageSize);
    if (genre) return apiService.searchMoviesByGenre(genre, pageNumber, pageSize);
    return apiService.getPagedMovies(pageNumber, pageSize);
  };


  const fetchMovies = async (pageNumber = 0, appliedFilters = filters, size = pageSize) => {
    setLoading(true);
    try {
      const response = await getMoviesFromAPI(appliedFilters, pageNumber, size);
      const filtered = (response.content || []).filter(movie => {
        if (appliedFilters.genre && !movie.genre.toLowerCase().includes(appliedFilters.genre.toLowerCase())) return false;
        if (appliedFilters.year && movie.year?.toString() !== appliedFilters.year.toString()) return false;
        return true;
      });

      setMovies(filtered);
      setTotalPages(response.totalPages || 1);
      setPage(pageNumber);
    } catch (err) {
      console.error('Failed to fetch movies', err);
    } finally {
      setLoading(false);
    }
  };

  // Extracted logic
  const MoviesContent = ({}) => (
    <>
      {!loading && filteredMovies.length > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          fetchMovies={fetchMovies}
          pageSize={pageSize}
          setPageSize={(size) => {
            setPageSize(size);
            setPage(0);               // reset page immediately
            fetchMovies(0, filters, size); // fetch first page with new size
          }}
        />

      )}

      <MovieGrid
        movies={movies} // already filtered by API
        loading={loading}
        error={null}
        emptyIcon={Film}
        emptyTitle="No movies found"
        emptyDescription={
          filters.searchTerm
            ? 'No movies match your search criteria.'
            : 'No movies available yet.'
        }
        showSearch={true}
        onSearch={(newFilters) => {
          setFilters(newFilters);
          fetchMovies(0, newFilters);
        }}
        onClear={() => {
          const clearedFilters = {searchTerm: '', searchType: 'title', genre: '', year: ''};
          setFilters(clearedFilters);
          fetchMovies(0, clearedFilters);
        }}
        initialFilters={filters}
        userLists={userLists}
        handleListUpdate={fetchUserLists}
      />

      {/* Pagination */}
      {!loading && filteredMovies.length > 0 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          fetchMovies={fetchMovies}
        />
      )}

    </>
  );

  const PageHeader = ({title, description}) => (
    <div className="text-center space-y-4">
      <h1 className="text-4xl font-bold text-foreground mt-1.5">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-blue-700">{title}</span>
      </h1>
      <p className="text-muted-foreground max-w-2xl mx-auto pb-4">{description}</p>
    </div>
  );

  const fetchUserLists = async () => {
    if (!user) return;

    try {
      const [favorites, watchlist] = await Promise.all([
        apiService.getUserList(user.id || 1, 'FAVORITE').catch(() => []),
        apiService.getUserList(user.id || 1, 'WATCHLIST').catch(() => []),
      ]);

      const combinedLists = [
        ...(Array.isArray(favorites) ? favorites.map(movie => ({movieId: movie.id, listType: 'FAVORITE'})) : []),
        ...(Array.isArray(watchlist) ? watchlist.map(movie => ({movieId: movie.id, listType: 'WATCHLIST'})) : []),
      ];

      setUserLists(combinedLists);
    } catch (err) {
      console.error('Failed to fetch user lists', err);
    }
  };

  const filteredMovies = movies.filter((movie) => {
    const term = filters.searchTerm.toLowerCase();

    if (filters.searchType === 'title' && !movie.title.toLowerCase().includes(term)) return false;
    if (filters.searchType === 'genre' && !movie.genre.toLowerCase().includes(term)) return false;
    if (filters.searchType === 'director' && !(movie.directorDTO?.name || '').toLowerCase().includes(term)) return false;
    if (filters.searchType === 'year' && movie.year?.toString() !== term) return false;

    if (filters.genre && !movie.genre.toLowerCase().includes(filters.genre.toLowerCase())) return false;
    if (filters.year && movie.year !== filters.year) return false;

    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header/>

      <PageHeader
        title="Discover Movies"
        description="Explore movies, find your next favorite film, add movies to your watchlist, and build your personal collection of absolute cinema."
      />

      <main className="container mx-auto px-4 py-8">
        <MoviesContent/>
      </main>
    </div>
  );
};

export default MoviesPage;
