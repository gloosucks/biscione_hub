import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Search, Bell, Menu, LogOut, User as UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [location] = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!user) return null;

  return (
    <nav
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 px-4 md:px-12 py-4 flex items-center justify-between",
        isScrolled ? "bg-black/95 shadow-md" : "bg-gradient-to-b from-black/80 to-transparent"
      )}
    >
      <div className="flex items-center gap-8">
        <Link href="/">
          <span className="text-3xl font-display font-bold text-primary cursor-pointer tracking-tighter hover:scale-105 transition-transform">
            STREAMIO
          </span>
        </Link>
        
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
          <Link href="/">
             <span className={cn("cursor-pointer hover:text-white transition-colors", location === "/" && "text-white font-bold")}>Home</span>
          </Link>
          <Link href="/series">
             <span className={cn("cursor-pointer hover:text-white transition-colors", location === "/series" && "text-white font-bold")}>TV Shows</span>
          </Link>
          <Link href="/movies">
             <span className={cn("cursor-pointer hover:text-white transition-colors", location === "/movies" && "text-white font-bold")}>Movies</span>
          </Link>
          <Link href="/mylist">
             <span className={cn("cursor-pointer hover:text-white transition-colors", location === "/mylist" && "text-white font-bold")}>My List</span>
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-4 text-white">
        <Link href="/search">
          <Search className="w-5 h-5 cursor-pointer hover:text-gray-300 transition-colors" />
        </Link>
        <Bell className="w-5 h-5 cursor-pointer hover:text-gray-300 transition-colors hidden sm:block" />
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-2 cursor-pointer group">
              <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center overflow-hidden border border-transparent group-hover:border-white/50 transition-all">
                {user.profileImageUrl ? (
                   <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                   <UserIcon className="w-5 h-5" />
                )}
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 bg-black/95 border-white/10 text-white" align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem className="cursor-pointer focus:bg-white/10 focus:text-white">Settings</DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer focus:bg-white/10 focus:text-white" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
