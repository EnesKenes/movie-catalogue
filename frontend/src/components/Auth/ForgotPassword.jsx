import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Alert, AlertDescription } from '../ui/alert';
import { Film, Loader2 } from 'lucide-react';
import { useToast } from '../../hooks/use-toast';
import apiService from "../../services/api";
import LogoHeader from "../ui/LogoHeader.jsx";


const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiService.forgotPassword(email);

      setSubmitted(true);
      toast({
        title: "Reset link sent",
        description: "If an account exists with that email, you’ll receive a reset link shortly."
      });
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Something went wrong. Please try again later."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero p-6">
      <div className="w-full max-w-md">
        <LogoHeader/>

        <Card className="bg-gradient-card border-border shadow-xl shadow-black/25 rounded-2xl">
          <CardHeader className="space-y-2">
            <CardTitle className="text-2xl text-center font-bold tracking-wide">
              Forgot Password
            </CardTitle>
            <CardDescription className="text-center text-muted-foreground text-sm">
              Enter your email and we’ll send you a link to reset your password.
              The link will expire after 30 minutes.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {submitted ? (
              <Alert className="mb-5 rounded-lg shadow-md">
                <AlertDescription>
                  If the email exists in our system, a password reset link has been sent.
                  Please check your inbox.
                </AlertDescription>
              </Alert>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-medium">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your account email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="off"
                    spellCheck={false}
                    className="px-4 py-3 rounded-xl transition-shadow duration-300 focus:shadow-glow-accent"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-primary hover:shadow-glow-primary transition-all duration-300 rounded-b py-3 mt-4 text-lg"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin"/>
                      Sending...
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
