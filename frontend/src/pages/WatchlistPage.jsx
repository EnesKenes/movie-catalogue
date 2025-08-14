import { Bookmark } from 'lucide-react';
import UserMoviesPage from '../components/Movies/UserMoviesPage';

const WatchlistPage = () => (
  <UserMoviesPage
    listType="WATCHLIST"
    icon={Bookmark}
    title="My Watchlist"
    description="Movies you've saved to watch later. Keep track of films that caught your interest and never miss out on a great movie again."
    emptyTitle="Your watchlist is empty"
    emptyDescription="Start building your watchlist by browsing movies and clicking the bookmark icon on films you want to watch later."
    emptyButtonText="Browse Movies"
    emptyButtonHref="/movies"
    gradientFrom="from-blue-400"
    gradientTo="to-blue-600"
  />
);

export default WatchlistPage;
