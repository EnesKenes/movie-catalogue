import React from 'react';
import {Badge} from '../ui/badge';
import {Button} from '../ui/button';
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger} from '../ui/dialog';
import {Plus} from 'lucide-react';
import SearchBar from '../Movies/SearchBar';
import Pagination from './Pagination';

const PaginatedList = ({
                         title,
                         description,
                         items,
                         filteredItems,
                         loading,
                         error,
                         filters,
                         onFiltersChange,
                         onClearFilters,
                         pagination,
                         isCreateOpen,
                         onCreateOpenChange,
                         CreateForm,
                         EmptyState,
                         ItemCard,
                         icon: Icon
                       }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({length: 6}).map((_, i) => (
          <div key={i} className="h-24 bg-muted rounded animate-pulse"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
          <Badge variant="secondary">{filteredItems.length} items</Badge>
        </div>

        {CreateForm && (
          <Dialog open={isCreateOpen} onOpenChange={onCreateOpenChange}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2"/>
                Add {title.replace(' Manager', '').replace('s', '')}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New {title.replace(' Manager', '').replace('s', '')}</DialogTitle>
              </DialogHeader>
              <CreateForm/>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Search Bar */}
      <SearchBar
        onSearch={onFiltersChange}
        onClear={onClearFilters}
        initialFilters={filters}
      />

      {/* Pagination Top */}
      {filteredItems.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          fetchMovies={pagination.goToPage}
          pageSize={pagination.pageSize}
          setPageSize={pagination.changePageSize}
        />
      )}

      {/* Items List */}
      <div className="space-y-1">
        {filteredItems.map((item, index) => (
          <ItemCard key={item.id || index} item={item}/>
        ))}
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 && EmptyState && <EmptyState/>}

      {/* Pagination Bottom */}
      {filteredItems.length > 0 && (
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          fetchMovies={pagination.goToPage}
          pageSize={pagination.pageSize}
          setPageSize={pagination.changePageSize}
        />
      )}
    </div>
  );
};

export default PaginatedList;