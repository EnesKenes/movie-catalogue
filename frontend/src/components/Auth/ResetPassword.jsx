import React, {useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {Button} from '../ui/button';
import {Input} from '../ui/input';
import {Label} from '../ui/label';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '../ui/card';
import {CheckCircle, Eye, EyeOff, Loader2} from 'lucide-react';
import {useToast} from '../ui/use-toast';
import apiService from '../../services/api';
import LogoHeader from "../ui/LogoHeader";

const ResetPassword = () => {
  const [formData, setFormData] = useState({password: '', confirmPassword: ''});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState([]);
  const {toast} = useToast();
  const navigate = useNavigate();

  const query = new URLSearchParams(useLocation().search);
  const token = query.get('token');

  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 6) errors.push('At least 6 characters');
    if (!/[A-Z]/.test(password)) errors.push('One uppercase letter');
    if (!/[a-z]/.test(password)) errors.push('One lowercase letter');
    if (!/[0-9]/.test(password)) errors.push('One number');
    return errors;
  };

  const handleInputChange = (e) => {
    const {name, value} = e.target;
    setFormData(prev => ({...prev, [name]: value}));

    if (name === 'password') setPasswordErrors(validatePassword(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const passwordValidationErrors = validatePassword(formData.password);
    if (passwordValidationErrors.length > 0) {
      toast({variant: 'destructive', title: 'Error', description: 'Password does not meet requirements.'});
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast({variant: 'destructive', title: 'Error', description: 'Passwords do not match.'});
      return;
    }

    setLoading(true);
    try {
      await apiService.resetPassword(token, formData.password);
      setSuccess(true);
      toast({title: 'Password Reset', description: 'Your password has been successfully reset.'});

      // Redirect after 4 seconds
      setTimeout(() => {
        navigate('/login');
      }, 4000);
    } catch (err) {
      toast({variant: 'destructive', title: 'Error', description: err.message || 'Something went wrong.'});
    } finally {
      setLoading(false);
    }
  };

  const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-6">
      <div className="w-full max-w-md">
        <LogoHeader/>

        <Card className="bg-gradient-card border-border shadow-xl shadow-black/25 rounded-2xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-center font-bold tracking-wide">Reset Password</CardTitle>
            <CardDescription className="text-center text-muted-foreground text-sm">
              Enter your new password below
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="text-center text-green-600 font-semibold">Password successfully reset!</div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="password" className="font-medium">New Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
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
                      {showPassword ? <EyeOff className="h-5 w-5 text-muted-foreground"/> :
                        <Eye className="h-5 w-5 text-muted-foreground"/>}
                    </Button>
                  </div>
                  {formData.password.length > 0 && (
                    <div className="space-y-1 mt-2 text-xs">
                      {['At least 6 characters', 'One uppercase letter', 'One lowercase letter', 'One number'].map((req, idx) => {
                        const valid = !passwordErrors.includes(req);
                        return (
                          <div key={idx}
                               className={`flex items-center gap-1 ${valid ? 'text-green-500' : 'text-muted-foreground'}`}>
                            <CheckCircle className={`h-3 w-3 ${valid ? 'opacity-100' : 'opacity-30'}`}/>
                            <span>{req}</span>
                          </div>
                        );
                      })}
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
                      placeholder="Confirm new password"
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
                      {showConfirmPassword ? <EyeOff className="h-5 w-5 text-muted-foreground"/> :
                        <Eye className="h-5 w-5 text-muted-foreground"/>}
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
                      <Loader2 className="mr-2 h-5 w-5 animate-spin"/> Resetting...
                    </>
                  ) : 'Reset Password'}
                </Button>
              </form>
            )}

            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground">
                Remembered your password?{' '}
                <Link to="/login" className="text-primary font-semibold hover:text-primary-hover transition-colors">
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

export default ResetPassword;
