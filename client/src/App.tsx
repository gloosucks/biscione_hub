import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useEffect } from "react";

// Pages
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Details from "@/pages/Details";
import Watch from "@/pages/Watch";
import MyList from "@/pages/MyList";
import SearchPage from "@/pages/Search";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !user) {
      // Don't redirect immediately to allow Landing page to show if path is /
      // But for protected routes, we might want to specific behavior
    }
  }, [user, isLoading]);

  if (isLoading) return <div className="h-screen bg-black" />;

  if (!user) {
    // Redirect to landing handled by Main Switch usually, or redirect to login API
    // Here we just render Landing if not auth for root, or redirect for others
    if (rest.path === "/") return <Landing />;
    window.location.href = "/api/login";
    return null;
  }

  return <Component />;
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="h-screen w-full bg-black flex items-center justify-center">
      <div className="w-12 h-12 border-t-2 border-red-600 rounded-full animate-spin" />
    </div>;
  }

  return (
    <Switch>
      <Route path="/">
        {user ? <Home /> : <Landing />}
      </Route>
      
      <Route path="/series">
        {user ? <Home /> : <Landing />} 
        {/* Reuse Home but filter - for MVP just reuse */}
      </Route>
      
      <Route path="/movies">
        {user ? <Home /> : <Landing />}
      </Route>

      <Route path="/title/:type/:id">
        {(params) => user ? <Details params={params} /> : <Landing />}
      </Route>

      <Route path="/watch/:type/:id">
        {(params) => user ? <Watch params={params} /> : <Landing />}
      </Route>

      <Route path="/mylist">
        {user ? <MyList /> : <Landing />}
      </Route>

      <Route path="/search">
        {user ? <SearchPage /> : <Landing />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark min-h-screen bg-background text-foreground font-sans antialiased">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
