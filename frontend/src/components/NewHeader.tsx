import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogoIcon } from './Icons';

const NewHeader: React.FC = () => {
  const location = useLocation();
  
  const getLinkClass = (path: string) => {
    const isActive = location.pathname === path;
    return `text-sm font-medium transition-all duration-200 py-2 px-3 rounded-md ${
      isActive 
        ? 'text-primary bg-primary/10 border border-primary/30 shadow-lg shadow-primary/20' 
        : 'text-gray-300 hover:text-primary hover:bg-primary/5'
    }`;
  };

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-primary/20 bg-black/95 backdrop-blur-sm px-10 py-4 relative">
      {/* Subtle grid background */}
      <div 
        className="absolute inset-0 opacity-3"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 65, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 65, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '30px 30px'
        }}
      ></div>
      
      <Link to="/" className="flex items-center gap-4 text-white hover:text-primary transition-colors relative z-10">
        <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center group hover:bg-primary/20 transition-colors">
          <svg className="w-6 h-6 text-primary group-hover:drop-shadow-[0_0_8px_rgba(0,255,65,0.8)]" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 3h18v18H3V3zm16 16V5H5v14h14zM7 7h10v2H7V7zm0 4h10v2H7v-2zm0 4h7v2H7v-2z"/>
          </svg>
        </div>
        <h2 className="text-xl font-bold tracking-wide">
          <span className="text-white">Recon</span>
          <span className="text-primary drop-shadow-[0_0_8px_rgba(0,255,65,0.6)]">Wizard</span>
        </h2>
      </Link>
      
      <div className="flex flex-1 justify-end gap-8 items-center relative z-10">
        <div className="hidden md:flex items-center gap-8">
          <Link className={getLinkClass('/')} to="/">Home</Link>
          <Link className={getLinkClass('/features')} to="/features">Features</Link>
          <Link className={getLinkClass('/web')} to="/web">WebAppRecon</Link>
          <Link className={getLinkClass('/osint')} to="/osint">OSINT</Link>
          <Link className={getLinkClass('/docs')} to="/docs">Docs</Link>
          <Link className={getLinkClass('/github')} to="/github">GitHub</Link>
          <Link className={getLinkClass('/reports')} to="/reports">Reports</Link>
        </div>
        <button className="flex items-center justify-center rounded-lg w-10 h-10 bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 hover:border-primary/50 transition-all duration-200 hover:shadow-lg hover:shadow-primary/20">
          <svg fill="currentColor" height="18px" viewBox="0 0 256 256" width="18px" xmlns="http://www.w3.org/2000/svg">
            <path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216ZM48,184c7.7-13.24,16-43.92,16-80a64,64,0,1,1,128,0c0,36.05,8.28,66.73,16,80Z"></path>
          </svg>
        </button>

      </div>
    </header>
  );
};

export default NewHeader;