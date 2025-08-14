import React, { useState, useEffect } from 'react';
import Header from '../components/Layout/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useNavigate } from 'react-router-dom';
import apiService from '../services/api';
import { 
  Film, 
  Users, 
  User, 
  TrendingUp, 
  Plus, 
  Search, 
  Star, 
  Calendar,
  BarChart3,
  Activity
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalMovies: 0,
    totalUsers: 0,
    totalDirectors: 0,
    recentMovies: [],
    recentUsers: []
  });
  const [loading, setLoading] = useState(true);
  const [systemStatus, setSystemStatus] = useState({
    online: false,
    checking: true,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [moviesResponse, usersResponse, directorsResponse] = await Promise.all([
          apiService.getPagedMovies(0, 5),
          apiService.getPagedUsers(0, 5),
          apiService.getPagedDirectors(0, 5)
        ]);

        setStats({
          totalMovies: moviesResponse.totalElements || 0,
          totalUsers: usersResponse.totalElements || 0,
          totalDirectors: directorsResponse.totalElements || 0,
          recentMovies: moviesResponse.content || [],
          recentUsers: usersResponse.content || []
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);


  useEffect(() => {
    const checkSystemStatus = async () => {
      try {
        await apiService.ping();
        setSystemStatus({ online: true, checking: false });
      } catch (error) {
        setSystemStatus({ online: false, checking: false });
      }
    };

    checkSystemStatus();

    // Optional: keep checking every 30 seconds
    const interval = setInterval(checkSystemStatus, 30000);

    return () => clearInterval(interval);
  }, []);

  const quickActions = [
    {
      title: 'Add New Movie',
      description: 'Add a new movie to the database',
      icon: Plus,
      action: () => navigate('/admin/movies?create=1'),
      color: 'bg-blue-500',
      hoverColor: 'hover:bg-blue-600'
    },
    {
      title: 'Add New Director',
      description: 'Register a new director',
      icon: User,
      action: () => navigate('/admin/directors?create=1'),
      color: 'bg-green-500',
      hoverColor: 'hover:bg-green-600'
    },
    {
      title: 'Manage Movies',
      description: 'View and edit all movies',
      icon: Film,
      action: () => navigate('/admin/movies'),
      color: 'bg-purple-500',
      hoverColor: 'hover:bg-purple-600'
    },
    {
      title: 'Manage Directors',
      description: 'View and edit all directors',
      icon: User,
      action: () => navigate('/admin/directors'),
      color: 'bg-teal-500',
      hoverColor: 'hover:bg-teal-600'
    },
    {
      title: 'Manage Users',
      description: 'View and manage user accounts',
      icon: Users,
      action: () => navigate('/admin/users'),
      color: 'bg-orange-500',
      hoverColor: 'hover:bg-orange-600'
    }
  ];

  const StatCard = ({ title, value, icon: Icon, description, trend, titleClassName = '', valueClassName = '' }) => (
    <Card className="bg-gradient-card border-border hover:shadow-card transition-all duration-300 mb-1">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className={`font-medium text-muted-foreground ${titleClassName}`}>
          {title}
        </CardTitle>
        <Icon className="text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className={`font-bold text-foreground -mt-4 ${valueClassName}`}>{value}</div>
        {description && (
          <p className="text-xs text-muted-foreground mt-">
            {description}
          </p>
        )}
        {trend && (
          <div className="flex items-center mt-2 text-xs">
            <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
            <span className="text-green-500">{trend}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 bg-muted rounded w-1/2 mb-2"></div>
                  <div className="h-3 bg-muted rounded w-full"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Welcome Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-foreground mt-1.5">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-blue-700">
                Admin Dashboard
              </span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Welcome to your admin dashboard. Manage movies, directors, and users from here.
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Movies"
              value={stats.totalMovies}
              icon={Film}
              description="Movies in database"
              titleClassName="text-xl"       // bigger title
              valueClassName="text-4xl"      // bigger number
            />
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={Users}
              description="Registered users"
              titleClassName="text-xl"
              valueClassName="text-4xl"
            />
            <StatCard
              title="Total Directors"
              value={stats.totalDirectors}
              icon={User}
              description="Directors in database"
              titleClassName="text-xl"
              valueClassName="text-4xl"
            />
            <StatCard
              title="System Status"
              value={
                systemStatus.checking
                  ? 'Checking...'
                  : systemStatus.online
                    ? 'Online'
                    : 'Offline'
              }
              icon={Activity}
              description={
                systemStatus.checking
                  ? 'Checking connection...'
                  : systemStatus.online
                    ? 'All systems operational'
                    : 'Cannot connect to backend'
              }
              titleClassName="text-xl"
              valueClassName="text-4xl"
            />

          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 mt-8">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-1">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Card 
                    key={index}
                    className="group cursor-pointer bg-gradient-card border-border hover:shadow-card transition-all duration-300 hover:scale-[1.02]"
                    onClick={action.action}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${action.color} ${action.hoverColor} transition-colors group-hover:shadow-lg`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                            {action.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {action.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Recent Activity */}
          <h2 className="text-2xl font-semibold mb-4 mt-8">Recent Actions</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-1">
            {/* Recent Movies */}
            <Card className="bg-gradient-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Film className="h-5 w-5" />
                  Recent Movies
                </CardTitle>
                <CardDescription>
                  Latest movies added to the database
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.recentMovies.length > 0 ? (
                  stats.recentMovies.map((movie) => (
                    <div key={movie.id} className="flex items-center justify-between p-3 bg-gradient-secondary rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">{movie.title}</h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {movie.year}
                          </span>
                          <span>{movie.genre}</span>
                          {movie.directorDTO && <span>{movie.directorDTO.name}</span>}
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigate(`/admin/movies/${movie.id}`)}
                      >
                        View
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">No recent movies</p>
                )}
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate('/admin/movies')}
                >
                  View All Movies
                </Button>
              </CardContent>
            </Card>

            {/* Recent Users */}
            <Card className="bg-gradient-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Recent Users
                </CardTitle>
                <CardDescription>
                  Latest user registrations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.recentUsers.length > 0 ? (
                  stats.recentUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-gradient-secondary rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">{user.username}</h4>
                        <div className="flex items-center gap-2">
                          {user.roles?.map((role) => (
                            <Badge key={role.id} variant="secondary" className="text-xs">
                              {role.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => navigate(`/admin/users/${user.username}`)}
                      >
                        View
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">No recent users</p>
                )}
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate('/admin/users')}
                >
                  View All Users
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;