import {Toaster} from "@/components/ui/toaster";
import {Toaster as Sonner} from "@/components/ui/sonner";
import {TooltipProvider} from "@/components/ui/tooltip";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {BrowserRouter, Navigate, Route, Routes} from "react-router-dom";
import {AuthProvider} from "./contexts/AuthContext";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import LoginForm from "./components/Auth/LoginForm";
import RegisterForm from "./components/Auth/RegisterForm";
import MoviesPage from "./pages/MoviesPage";
import WatchlistPage from "./pages/WatchlistPage";
import FavoritesPage from "./pages/FavoritesPage";
import AdminDashboard from "./pages/AdminDashboard";
import MoviesManager from "./pages/admin/MoviesManager";
import UsersManager from "./pages/admin/UsersManager";
import DirectorsManager from "./pages/admin/DirectorsManager";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./components/Auth/ForgotPassword";
import ResetPassword from "./components/Auth/ResetPassword";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster/>
        <Sonner/>
        <BrowserRouter>
          <Routes>
            {/* Redirect root based on role */}
            <Route path="/" element={<Navigate to="/movies" replace/>}/>

            {/* Public routes */}
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected user routes (block admins) */}
            <Route path="/movies" element={
              <ProtectedRoute blockAdmin>
                <MoviesPage/>
              </ProtectedRoute>
            }/>
            <Route path="/watchlist" element={
              <ProtectedRoute blockAdmin>
                <WatchlistPage/>
              </ProtectedRoute>
            }/>
            <Route path="/favorites" element={
              <ProtectedRoute blockAdmin>
                <FavoritesPage/>
              </ProtectedRoute>
            }/>

            {/* Protected admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard/>
              </ProtectedRoute>
            }/>
            <Route path="/admin/movies" element={
              <ProtectedRoute requireAdmin>
                <MoviesManager/>
              </ProtectedRoute>
            }/>
            <Route path="/admin/users" element={
              <ProtectedRoute requireAdmin>
                <UsersManager/>
              </ProtectedRoute>
            }/>
            <Route path="/admin/directors" element={
              <ProtectedRoute requireAdmin>
                <DirectorsManager/>
              </ProtectedRoute>
            }/>

            {/* Catch-all route */}
            <Route path="*" element={<NotFound/>}/>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

