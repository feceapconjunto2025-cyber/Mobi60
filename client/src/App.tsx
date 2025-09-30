import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/auth-context";
import { ComponentType } from "react";

// Pages
import Login from "@/pages/auth/login";
import UserDashboard from "@/pages/user/dashboard";
import SavedDestinations from "@/pages/user/saved-destinations";
import TripRequest from "@/pages/user/trip-request";
import UserProfile from "@/pages/user/profile";
import TripHistory from "@/pages/user/trip-history";
import TripTracking from "@/pages/user/trip-tracking";
import DriverDashboard from "@/pages/driver/dashboard";
import NotFound from "@/pages/not-found";

// Protected Route wrapper
function ProtectedRoute({ component: Component, ...props }: { component: ComponentType<any>; [key: string]: any }) {
  const auth = useAuth();
  
  // Wait for auth to initialize from localStorage before deciding to redirect
  if (!auth.isInitialized) {
    return null; // Or a loading spinner
  }
  
  if (!auth.user) {
    return <Redirect to="/login" />;
  }
  
  return <Component {...props} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/login" component={Login} />
      
      {/* User Routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={UserDashboard} />
      </Route>
      <Route path="/destinations">
        <ProtectedRoute component={SavedDestinations} />
      </Route>
      <Route path="/trip-request">
        <ProtectedRoute component={TripRequest} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={UserProfile} />
      </Route>
      <Route path="/trip-history">
        <ProtectedRoute component={TripHistory} />
      </Route>
      <Route path="/trip-tracking/:id">
        <ProtectedRoute component={TripTracking} />
      </Route>
      
      {/* Driver Routes */}
      <Route path="/driver/dashboard">
        <ProtectedRoute component={DriverDashboard} />
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
