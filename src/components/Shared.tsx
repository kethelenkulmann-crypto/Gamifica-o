import React from 'react';
import { motion } from 'motion/react';
import { Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string, key?: React.Key }) => (
  <div className={`bg-dashboard-card border border-slate-800/50 rounded-[12px] p-6 shadow-sm hover:shadow-md hover:border-slate-700/50 transition-all duration-300 ${className}`}>
    {children}
  </div>
);

export const GoldText = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <span className={`text-dashboard-gold font-bold ${className}`}>{children}</span>
);

export const ProgressBar = ({ progress, goal }: { progress: number, goal: number }) => {
  const percentage = Math.min((progress / goal) * 100, 100);
  return (
    <div className="w-full bg-slate-800/50 rounded-full h-2 overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="h-full bg-dashboard-gold shadow-[0_0_12px_rgba(250,204,21,0.3)]"
      />
    </div>
  );
};

export const Avatar = ({ src, name, size = "md", className = "" }: { src: string, name: string, size?: "sm" | "md" | "lg" | "xl", className?: string }) => {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-14 h-14",
    xl: "w-20 h-20"
  };
  return (
    <div className={`${sizes[size]} rounded-full border border-slate-700 overflow-hidden bg-slate-800 flex-shrink-0 ${className}`}>
      {src ? (
        <img src={src} alt={name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-xs">
          {name.charAt(0)}
        </div>
      )}
    </div>
  );
};

export const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 h-16 bg-dashboard-bg/80 backdrop-blur-xl border-b border-slate-800/50 z-50 flex items-center justify-between px-8">
    <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
      <div className="w-9 h-9 bg-dashboard-gold rounded-lg flex items-center justify-center shadow-lg shadow-dashboard-gold/20">
        <Trophy className="text-slate-900 w-5 h-5" />
      </div>
      <h1 className="text-lg font-display font-bold tracking-tight">
        Guardiões <span className="text-dashboard-gold">da Excelência</span>
      </h1>
    </Link>
  </nav>
);
