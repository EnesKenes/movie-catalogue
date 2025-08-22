import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import { Bookmark, Calendar, Edit, Heart, Trash2, User } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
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
import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

const MovieCard = ({ movie, directors = [], onListUpdate, userLists = [], onEdit, onDelete }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const [inFavorites, setInFavorites] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);

  // Ratings
  const [avgRating, setAvgRating] = useState(0);
  const [userRating, setUserRating] = useState(0);

  useEffect(() => {
    setInFavorites(userLists.some(item => item.movieId === movie.id && item.listType === 'FAVORITE'));
    setInWatchlist(userLists.some(item => item.movieId === movie.id && item.listType === 'WATCHLIST'));
  }, [userLists, movie.id]);

  useEffect(() => {
    fetchRatings();
  }, [movie, user]);

  const fetchRatings = async () => {
    try {
      const avg = await apiService.getAverageRating(movie.id);
      setAvgRating(avg || 0);

      if (user?.id) {
        const userRate = await apiService.getUserRating(user.id, movie.id);
        setUserRating(userRate?.rating || 0);
      }
    } catch (err) {
      console.error('Failed to fetch ratings', err);
    }
  };

  const handleRate = async (value) => {
    if (!user?.id) return;
    try {
      await apiService.rateMovie({
        user: { id: user.id },
        movie: { id: movie.id },
        rating: value
      });
      setUserRating(value);
      const avg = await apiService.getAverageRating(movie.id);
      setAvgRating(avg || 0);
      toast({ title: "Rating submitted", description: `You rated "${movie.title}" ${value} stars` });
    } catch (err) {
      console.error('Failed to rate movie', err);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to rate movie' });
    }
  };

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

  const StarRating = ({ rating, onRate }) => {
    const [hover, setHover] = useState(0);
    const starSize = 28;

    const getStarIcon = (starIndex) => {
      const displayRating = hover || rating;
      if (displayRating >= starIndex) return <FaStar className="text-yellow-400" size={starSize} />;
      if (displayRating + 0.5 >= starIndex) return <FaStarHalfAlt className="text-yellow-400" size={starSize} />;
      return <FaRegStar className="text-gray-300" size={starSize} />;
    };

    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <span
            key={star}
            className="cursor-pointer"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const isHalf = e.clientX - rect.left < rect.width / 2;
              setHover(isHalf ? star - 0.5 : star);
            }}
            onMouseLeave={() => setHover(0)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const isHalf = e.clientX - rect.left < rect.width / 2;
              const value = isHalf ? star - 0.5 : star;
              onRate(value);
            }}
          >
          {getStarIcon(star)}
        </span>
        ))}
      </div>
    );
  };


  return (
    <Card className="relative group bg-gradient-card border-border hover:shadow-card transition-all duration-300 hover:scale-[1.02] overflow-hidden">
      <div className="flex items-center gap-4 p-4 relative">
        {/* Movie Image */}
        <div className="flex-shrink-0 relative" style={{ width: '240px' }}>
          <img src={movie.imagePath || '/placeholder.jpg'} alt={movie.title} className="object-contain rounded-md" />
        </div>

        {/* Movie Info */}
        <CardContent className="p-0 flex-1 space-y-3">
          <div className="space-y-2">
            <h3 className="font-semibold text-lg line-clamp-2 text-foreground group-hover:text-primary transition-colors">{movie.title}</h3>

            {/* Global Rating */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FaStar className="mb-1 h-4 w-4"  /><span>{avgRating.toFixed(1)} / 5</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="mb-1 h-4 w-4" /><span>{movie.year}</span>
            </div>
            {movie.directorDTO &&
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="mb-1 h-4 w-4" /><span className="line-clamp-1">{movie.directorDTO.name}</span>
              </div>}
            <Badge variant="outline" className="text-xs">{movie.genre}</Badge>
            {movie.description && <div className="flex items-center gap-2 pt-3 pl-2 text-sm text-muted-foreground"><span className="line-clamp-1">{movie.description}</span></div>}

            {/* User Rating Stars */}
            {!user?.isAdmin && (
              <div className="mt-4">
                <div className="text-sm font-medium text-muted-foreground mb-1">Rate this movie:</div>
                <StarRating rating={userRating} onRate={handleRate} />
              </div>
            )}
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
