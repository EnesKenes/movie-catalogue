import React from 'react';
import { Button } from '../ui/button';
import { useAuth } from '../../contexts/AuthContext';
import {
  Film,
  LogOut,
  User,
  Home,
  Clapperboard,
  HeartIcon, Bookmark,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = user?.isAdmin
      ? [
        { label: 'Dashboard', path: '/admin', icon: Home },
        { label: 'Movies', path: '/admin/movies', icon: Film },
        { label: 'Directors', path: '/admin/directors', icon: Clapperboard },
        { label: 'Users', path: '/admin/users', icon: User }
      ]
      : [
        { label: 'Movies', path: '/movies', icon: Film },
        { label: 'Watchlist', path: '/watchlist', icon: Bookmark },
        { label: 'Favorites', path: '/favorites', icon: HeartIcon }
      ];

  return (
      <header className="bg-gradient-card border-b border-border backdrop-blur-sm sticky top-0 z-50 mt-4 pb-4 mb-4">
        <div className="container mx-auto px-4">
          <div className="relative flex items-center h-16">
            {/* Left: Logo */}
            <div
                className="flex items-center gap-2 cursor-pointer group rounded-lg bg-gradient-primary p-2 group-hover:shadow-glow-primary transition-all duration-300"
                onClick={() => navigate(user?.isAdmin ? '/admin' : '/movies')}
            >
              <Film className="h-6 w-6 text-primary-foreground" />
              <h1 className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                CinePortal
              </h1>
            </div>

            {/* Center: Nav (absolute center) */}
            <nav className="hidden md:flex items-center gap-1 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                    <Button
                        key={item.path}
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        onClick={() => navigate(item.path)}
                        className={`flex items-center gap-2 ${
                            isActive
                                ? 'bg-gradient-primary text-primary-foreground shadow-glow-primary'
                                : 'hover:bg-secondary/50'
                        }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                );
              })}
            </nav>

            {/* Right: User info + logout */}
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium text-foreground">
                  {user?.username}
                </span>
                <span className="text-xs text-muted-foreground">
                  {user?.isAdmin ? 'Administrator' : 'User'}
                </span>
              </div>

              <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="flex items-center gap-2 hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>
  );
};

export default Header;
