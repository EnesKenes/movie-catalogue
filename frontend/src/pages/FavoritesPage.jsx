import { Heart } from 'lucide-react';
import UserMoviesPage from '../components/Movies/UserMoviesPage';

const FavoritesPage = () => (
  <UserMoviesPage
    listType="FAVORITE"
    icon={Heart}
    title="My Favorites"
    description="Your collection of your favorite movies. These are the films that left a lasting impression and deserve a special place in your cinematic journey."
    emptyTitle="No favorites yet"
    emptyDescription="Discover amazing movies and mark your favorites by clicking the heart icon. Build your personal collection of cinematic gems."
    emptyButtonText="Discover Movies"
    emptyButtonHref="/movies"
    gradientFrom="from-red-400"
    gradientTo="to-red-600"
  />
);

export default FavoritesPage;
