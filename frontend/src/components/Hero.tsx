import React from 'react';
import { Link } from 'react-router-dom';

const Hero: React.FC = () => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto w-full">
        <div className="text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Secure your digital presence from threats - UPDATED
            </h1>
            
            <p className="text-lg sm:text-xl text-gray-300 mb-8">
              Keep your applications safe with comprehensive vulnerability assessments from MIT CBC, your partner in cybersecurity.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/web"
                className="inline-flex items-center justify-center px-8 py-4 bg-primary hover:bg-primary-dark text-black font-semibold rounded-lg shadow-lg shadow-primary/25 transition-all duration-200 transform hover:scale-105"
              >
                Start VAPT Scan
              </Link>
              
              <button className="inline-flex items-center justify-center px-8 py-4 bg-primary/10 hover:bg-primary/20 text-primary font-semibold rounded-lg border border-primary/50 transition-all duration-200">
                Learn more
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
