import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Film, Loader2, Eye, EyeOff } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';

const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userData = await login(username, password);
      toast({
        title: "Welcome back!",
        description: `Logged in as ${userData.username}`,
      });

      if (userData.isAdmin) {
        navigate('/admin');
      } else {
        navigate('/movies');
      }

    } catch (err) {
      setError(err?.message ?? 'Login failed. Please check your credentials.');
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: err?.message ?? "Please check your credentials and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="flex items-center justify-center text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent  px-4 py-2 shadow-lg shadow-primary/30 select-none inline-block">
            <Film className="h-10 w-10 text-primary-foreground mr-3" />
            CinePortal
          </h1>
          {/*<p className="text-muted-foreground mt-3 tracking-wide font-semibold text-sm">*/}
          {/*  Your gateway to cinema*/}
          {/*</p>*/}
        </div>

        <Card className="bg-gradient-card border-border shadow-xl shadow-black/25 rounded-2xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-center font-bold tracking-wide">Sign In</CardTitle>
            <CardDescription className="text-center text-muted-foreground text-sm">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-5 rounded-lg shadow-md">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="username" className="font-medium">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="off"
                  spellCheck={false}
                  className="px-4 py-3 rounded-xl transition-shadow duration-300 focus:shadow-glow-accent"
                />
              </div>

              <div className="space-y-2 mt-2">
                <Label htmlFor="password" className="font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password" // browsers treats "off" differently for passwords
                    spellCheck={false}
                    className="pr-12 px-4 py-3 rounded-xl transition-shadow duration-300 focus:shadow-glow-accent"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-primary/10 transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <Eye className="h-5 w-5 text-muted-foreground" />
                    )}
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-primary hover:shadow-glow-primary transition-all duration-300 rounded-b py-3 mt-4 text-lg"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link
                  to="/register"
                  className="text-primary font-semibold hover:text-primary-hover transition-colors"
                >
                  Sign up
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginForm;
