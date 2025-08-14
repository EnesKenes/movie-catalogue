import React, { useState, useCallback } from 'react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Search, X, Filter } from 'lucide-react';
import { Badge } from '../ui/badge';

const SearchBar = ({ onSearch, onClear, initialFilters = {}, showFilters = false }) => {
  const [searchTerm, setSearchTerm] = useState(initialFilters.searchTerm || '');
  const [searchType, setSearchType] = useState(initialFilters.searchType || 'title');
  const [genre, setGenre] = useState(initialFilters.genre || '');
  const [year, setYear] = useState(initialFilters.year || '');
  const [isExpanded, setIsExpanded] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

  const handleSearch = useCallback(() => {
    const filters = {
      searchTerm: searchTerm.trim(),
      searchType,
      genre,
      year: year ? parseInt(year) : null
    };
    onSearch(filters);
  }, [searchTerm, searchType, genre, year, onSearch]);

  const handleClear = () => {
    setSearchTerm('');
    setSearchType('title');
    setGenre('');
    setYear('');
    setIsExpanded(false);
    onClear();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const hasActiveFilters = searchTerm || genre || year;
  const activeFilterCount = [searchTerm, genre, year].filter(Boolean).length;

  return (
    <div className="space-y-4 mb-4">
      {/* Main Search Bar */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={`Search...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyPress}
            className="pl-10 transition-all duration-300 focus:shadow-glow-accent"
            style={{ paddingLeft: '28px' }} // <-- forcing this because i cant find another way
          />
        </div>

        {/* Only show search type dropdown if showFilters is true */}
        {showFilters && (
          <Select value={searchType} onValueChange={setSearchType}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Search by..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="genre">Genre</SelectItem>
              <SelectItem value="director">Director</SelectItem>
              <SelectItem value="year">Year</SelectItem>
            </SelectContent>
          </Select>
        )}

        {/* Filter button only if showFilters is true */}
        {showFilters && (
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsExpanded(!isExpanded)}
            className={`relative ${activeFilterCount > 0 ? 'border-primary' : ''}`}
          >
            <Filter className="h-4 w-4" />
            {activeFilterCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
              >
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        )}

        <Button onClick={handleSearch} className="bg-gradient-primary hover:shadow-glow-primary">
          Search
        </Button>

        {hasActiveFilters && (
          <Button variant="outline" onClick={handleClear}>
            <X className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </div>


      {/* Advanced Filters (only if showFilters is true) */}
      {showFilters && isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gradient-secondary rounded-lg border border-border">
          {/* Genre free-text */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Genre</label>
            <Input
              type="text"
              placeholder="Type a genre..."
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="transition-all duration-300 focus:shadow-glow-accent"
            />
          </div>

          {/* Year dropdown */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Year</label>
            <Select
              value={year || "all"}
              onValueChange={(val) => setYear(val === "all" ? "" : val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
};


export default SearchBar;