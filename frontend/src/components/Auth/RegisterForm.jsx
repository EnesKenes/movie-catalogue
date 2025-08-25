import React, {useState} from 'react';
import {Button} from '../ui/button';
import {Input} from '../ui/input';
import {Label} from '../ui/label';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '../ui/card';
import {Alert, AlertDescription} from '../ui/alert';
import {useAuth} from '../../contexts/AuthContext';
import {Link, useNavigate} from 'react-router-dom';
import {CheckCircle, Eye, EyeOff, Film, Loader2} from 'lucide-react';
import {useToast} from '../../hooks/use-toast';

const RegisterForm = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [passwordErrors, setPasswordErrors] = useState([]);

  const {register} = useAuth();
  const navigate = useNavigate();
  const {toast} = useToast();

  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 6) errors.push('At least 6 characters');
    if (!/[A-Z]/.test(password)) errors.push('One uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('One lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('One number');
    return errors;
  };

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (name === 'password') {
      setPasswordErrors(validatePassword(value));
    }

    if (name === 'email') {
      if (!validateEmail(value)) {
        setError('Invalid email format');
      } else {
        setError('');
      }
    }

    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const passwordValidationErrors = validatePassword(formData.password);
    if (passwordValidationErrors.length > 0) {
      setError('Password does not meet requirements');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const userData = await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        roles: [{name: 'USER'}]
      });

      toast({
        title: "Account created successfully!",
        description: `Welcome to CinePortal, ${userData.username}!`,
      });

      navigate('/movies');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: err.message || "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1
            className="flex items-center justify-center text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent px-4 py-2 shadow-lg shadow-primary/30 select-none inline-block">
            <Film className="h-10 w-10 text-primary-foreground mr-3"/>
            CinePortal
          </h1>
          {/*<p className="text-muted-foreground mt-3 tracking-wide font-semibold text-sm">*/}
          {/*  Join the cinema community*/}
          {/*</p>*/}
        </div>

        <Card className="bg-gradient-card border-border shadow-xl shadow-black/25 rounded-2xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-center font-bold tracking-wide">Create Account</CardTitle>
            <CardDescription className="text-center text-muted-foreground text-sm">
              Sign up to start your cinematic journey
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
                  name="username"
                  type="text"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  className="px-4 py-3 rounded-xl transition-shadow duration-300 focus:shadow-glow-accent"
                />
              </div>

              <div className="space-y-2 mt-2">
                <Label htmlFor="email" className="font-medium">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="px-4 py-3 rounded-xl transition-shadow duration-300 focus:shadow-glow-accent"
                />
              </div>


              <div className="space-y-2 mt-2">
                <Label htmlFor="password" className="font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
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
                      <EyeOff className="h-5 w-5 text-muted-foreground"/>
                    ) : (
                      <Eye className="h-5 w-5 text-muted-foreground"/>
                    )}
                  </Button>
                </div>

                {/* Password Requirements */}
                {formData.password.length > 0 && (
                  <div className="space-y-1 mt-2">
                    <p className="text-xs text-muted-foreground">Password requirements:</p>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      {[
                        'At least 6 characters',
                        'One uppercase letter',
                        'One lowercase letter',
                        'One number'
                      ].map((requirement, index) => {
                        const isValid = !passwordErrors.includes(requirement);
                        return (
                          <div
                            key={index}
                            className={`flex items-center gap-1 ${
                              isValid ? 'text-green-500' : 'text-muted-foreground'
                            }`}
                          >
                            <CheckCircle className={`h-3 w-3 ${isValid ? 'opacity-100' : 'opacity-30'}`}/>
                            <span>{requirement}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 mt-2">
                <Label htmlFor="confirmPassword" className="font-medium">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required
                    className="pr-12 px-4 py-3 rounded-xl transition-shadow duration-300 focus:shadow-glow-accent"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-primary/10 transition-colors"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-muted-foreground"/>
                    ) : (
                      <Eye className="h-5 w-5 text-muted-foreground"/>
                    )}
                  </Button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-primary hover:shadow-glow-primary transition-all duration-300 rounded-b py-3 mt-4 text-lg"
                disabled={loading || !isPasswordValid}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin"/>
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-primary font-semibold hover:text-primary-hover transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RegisterForm;
