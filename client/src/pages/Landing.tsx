import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="relative min-h-screen flex flex-col bg-black text-white overflow-hidden font-sans">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center"
        style={{ 
          backgroundImage: `url('https://pixabay.com/get/ge34793b5bdb6c1cfec5f864ba3ccebc4595efc03dfb16fd8a007c3284bb7000cebd7371bd9b33ce1fbb773d0d0949e892f886ed7e4c94b7acc4baa923ff88cc6_1280.jpg')`, // Cinematic cinema background
        }}
      >
        <div className="absolute inset-0 bg-black/60 bg-gradient-to-t from-black via-black/40 to-black/80" />
      </div>

      {/* Header */}
      <header className="relative z-20 flex justify-between items-center px-6 py-6 md:px-12">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-primary tracking-tighter drop-shadow-lg">
          STREAMIO
        </h1>
        <Button 
          onClick={() => window.location.href = "/api/login"}
          className="bg-primary hover:bg-primary/90 text-white font-semibold px-6"
        >
          Sign In
        </Button>
      </header>

      {/* Hero Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 md:px-0">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl space-y-6"
        >
          <h2 className="text-4xl md:text-6xl font-bold leading-tight">
            Unlimited movies, TV shows, and more.
          </h2>
          <p className="text-lg md:text-2xl font-normal text-gray-200">
            Watch anywhere. Cancel anytime.
          </p>
          <p className="text-lg text-gray-300">
            Ready to watch? Enter your email to create or restart your membership.
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mt-8 w-full max-w-xl mx-auto">
             <Button 
               size="lg" 
               className="w-full md:w-auto h-14 text-xl px-8 bg-primary hover:bg-primary/90 rounded-sm flex items-center gap-2 group"
               onClick={() => window.location.href = "/api/login"}
             >
               Get Started
               <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
             </Button>
          </div>
        </motion.div>
      </main>
      
      {/* Decorative Gradient Bottom */}
      <div className="relative z-10 h-24 bg-gradient-to-t from-black to-transparent" />
    </div>
  );
}
