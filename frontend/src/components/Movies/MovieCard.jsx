import React, {useEffect, useState} from 'react';
import {Card, CardContent} from '../ui/card';
import {Button} from '../ui/button';
import {Badge} from '../ui/badge';
import {useAuth} from '../../contexts/AuthContext';
import apiService from '../../services/api';
import {Bookmark, Calendar, Edit, Heart, Trash2, User} from 'lucide-react';
import {useToast} from '../../hooks/use-toast';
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
} from '../ui/alert-dialog';

const MovieCard = ({movie, directors = [], onListUpdate, userLists = [], onEdit, onDelete}) => {
  const {user} = useAuth();
  const [loading, setLoading] = useState(false);
  const {toast} = useToast();
  const [inFavorites, setInFavorites] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    setInFavorites(userLists.some(item => item.movieId === movie.id && item.listType === 'FAVORITE'));
    setInWatchlist(userLists.some(item => item.movieId === movie.id && item.listType === 'WATCHLIST'));
  }, [userLists, movie.id]);

  const handleListAction = async (listType, action) => {
    if (!user) return;

    setLoading(true);
    try {
      if (action === 'add') {
        await apiService.addMovieToList(user.id, listType, movie.id);
        if (listType === 'FAVORITE') setInFavorites(true);
        if (listType === 'WATCHLIST') setInWatchlist(true);
        toast({title: "Added to list", description: `${movie.title} added to your ${listType.toLowerCase()}`});
      } else {
        await apiService.removeMovieFromList(user.id, listType, movie.id);
        if (listType === 'FAVORITE') setInFavorites(false);
        if (listType === 'WATCHLIST') setInWatchlist(false);
        toast({title: "Removed from list", description: `${movie.title} removed from your ${listType.toLowerCase()}`});
      }
      onListUpdate?.();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || `Failed to ${action} movie ${listType.toLowerCase()}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      className="relative group bg-gradient-card border-border hover:shadow-card transition-all duration-300 hover:scale-[1.02] overflow-hidden">
      <div className="flex items-center gap-4 p-4 relative">
        {/* Movie Image */}
        <div className="flex-shrink-0 relative" style={{width: '240px'}}>
          <img src={movie.imagePath || '/placeholder.jpg'} alt={movie.title} className="object-contain rounded-md"/>
        </div>

        {/* Movie Info */}
        <CardContent className="p-0 flex-1 space-y-3">
          <div className="space-y-2">
            <h3
              className="font-semibold text-lg line-clamp-2 text-foreground group-hover:text-primary transition-colors">{movie.title}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground"><Calendar
              className="h-4 w-4"/><span>{movie.year}</span></div>
            {movie.directorDTO &&
              <div className="flex items-center gap-2 text-sm text-muted-foreground"><User className="h-4 w-4"/><span
                className="line-clamp-1">{movie.directorDTO.name}</span></div>}
            <Badge variant="outline" className="text-xs">{movie.genre}</Badge>
            {movie.description && <div className="flex items-center gap-2 pt-3 pl-2 text-sm text-muted-foreground"><span
              className="line-clamp-1">{movie.description}</span></div>}
          </div>

        </CardContent>

        {/* User Action Buttons on the Right */}
        {user && !user.isAdmin && (
          <div className="flex flex-col items-end gap-2 ml-4">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleListAction('FAVORITE', inFavorites ? 'remove' : 'add')}
              disabled={loading}
              className="flex items-center gap-1"
            >
              <Heart
                className={`h-4 w-4 ${inFavorites ? 'fill-current text-red-500' : ''}`}
              />
              {inFavorites ? 'Favorited' : 'Favorite'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleListAction('WATCHLIST', inWatchlist ? 'remove' : 'add')}
              disabled={loading}
              className="flex items-center gap-1"
            >
              <Bookmark
                className={`h-4 w-4 ${inWatchlist ? 'fill-current text-blue-500' : ''}`}
              />
              {inWatchlist ? 'Watchlisted' : 'Watchlist'}
            </Button>
          </div>
        )}

        {/* Admin Buttons on the Right */}
        {user?.isAdmin && (onEdit || onDelete) && (
          <div className="flex flex-col items-end gap-2 ml-4">
            {onEdit && (
              <Button size="sm" variant="outline" onClick={() => onEdit(movie)}>
                <Edit className="h-4 w-4 mr-1"/>
                Edit
              </Button>
            )}
            {onDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4 mr-1"/>
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Movie</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{movie.title}"? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(movie.id)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        )}
      </div>

    </Card>
  );
};

export default MovieCard;
