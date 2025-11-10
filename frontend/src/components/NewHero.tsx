import React from 'react';
import { Link } from 'react-router-dom';
import ReconWizardChatbot from './ReconWizardChatbot';

const AnimatedTitle: React.FC = () => {
  return (
    <div className="relative">
      <style dangerouslySetInnerHTML={{
        __html: `
          .animated-button {
            margin: 0;
            height: auto;
            background: transparent;
            padding: 0;
            border: none;
            cursor: pointer;
            --border-right: 4px;
            --text-stroke-color: rgba(0, 255, 65, 0.3);
            --animation-color: #00ff41;
            --fs-size: 2.2em;
            letter-spacing: 2px;
            text-decoration: none;
            font-size: var(--fs-size);
            font-family: "Space Grotesk", sans-serif;
            position: relative;
            text-transform: uppercase;
            color: transparent;
            -webkit-text-stroke: 1px var(--text-stroke-color);
            filter: drop-shadow(0 0 10px rgba(0, 255, 65, 0.3));
          }
          .hover-text {
            position: absolute;
            box-sizing: border-box;
            color: var(--animation-color);
            width: 0%;
            inset: 0;
            border-right: var(--border-right) solid var(--animation-color);
            overflow: hidden;
            transition: 0.6s ease-in-out;
            -webkit-text-stroke: 1px var(--animation-color);
            filter: drop-shadow(0 0 20px rgba(0, 255, 65, 0.8));
          }
          .animated-button:hover .hover-text {
            width: 100%;
          }
        `
      }} />
      <div className="p-8 rounded-lg bg-black/20 border border-primary/20 backdrop-blur-sm">
        <button className="animated-button">
          <span className="actual-text">&nbsp;ReconWizard &nbsp;</span>
          <span aria-hidden="true" className="hover-text">&nbsp;ReconWizard&nbsp;</span>
        </button>
      </div>
    </div>
  );
};

const NewHero: React.FC = () => {

  return (
    <main className="px-4 sm:px-6 md:px-10 lg:px-20 xl:px-40 py-10 lg:py-20 bg-black relative overflow-hidden min-h-full">
      {/* Subtle grid background */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 65, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 65, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      ></div>
      
      {/* Ambient glow effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary/3 rounded-full blur-3xl"></div>
      
      {/* Hero Section */}
      <div className="flex flex-col lg:flex-row gap-12 lg:gap-16 items-center relative z-10">
        <div className="flex-1 space-y-6 animate-fade-in-up">
          <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight drop-shadow-lg">
            Automate Reconnaissance in One Command with{' '}
            <span className="text-primary drop-shadow-[0_0_10px_rgba(0,255,65,0.5)]">ReconWizard</span>
          </h1>
          <p className="text-base md:text-lg text-gray-300 leading-relaxed">
            Fast, modular vulnerability scanning and intelligence reporting for students, hackers, and professionals.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link 
              to="/web"
              className="px-6 py-3 rounded-lg bg-primary text-black font-bold text-sm hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 border border-primary/50"
            >
              Start Recon Scan
            </Link>
            <button className="px-6 py-3 rounded-lg bg-transparent border-2 border-primary/50 text-primary font-bold text-sm hover:bg-primary/10 hover:border-primary transition-all duration-200 hover:shadow-lg hover:shadow-primary/20">
              Learn More
            </button>
          </div>
        </div>
        <div className="flex-1 w-full animate-fade-in-down flex justify-center">
          <AnimatedTitle />
        </div>
      </div>

      {/* CLI Tool Section */}
      <div className="mt-16 relative z-10 animate-fade-in-up">
        <div className="rounded-xl border border-primary/30 bg-black/40 backdrop-blur-sm p-8 shadow-xl shadow-primary/10">
          <div className="flex flex-col lg:flex-row gap-8 items-center">
            <div className="flex-1 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30">
                <span className="text-primary text-sm font-semibold">🖥️ COMMAND LINE INTERFACE</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                Also Available as a <span className="text-primary">CLI Tool</span>
              </h2>
              <p className="text-gray-300 text-base leading-relaxed">
                Prefer the terminal? ReconWizard CLI brings all the power of our platform to your command line with interactive mode, automated scanning, and JSON export capabilities.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold">Interactive Mode</p>
                    <p className="text-gray-400 text-sm">Guided workflows for beginners and quick scans</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold">Full OSINT Suite</p>
                    <p className="text-gray-400 text-sm">Subdomain discovery, Shodan, VirusTotal integration</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold">Automation Ready</p>
                    <p className="text-gray-400 text-sm">Perfect for CI/CD pipelines and scheduled scans</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex-1 w-full">
              <div className="rounded-lg bg-black border border-primary/20 p-6 font-mono text-sm shadow-2xl">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-primary/20">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="ml-2 text-gray-400 text-xs">ReconWizard CLI</span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-primary">$</span>
                    <span className="text-gray-300">npm start interactive</span>
                  </div>
                  <div className="text-gray-500 pl-4">
                    <p>? Select scan type:</p>
                    <p className="text-primary">❯ Subdomain Discovery</p>
                    <p className="pl-2">Shodan IP Scan</p>
                    <p className="pl-2">VirusTotal Analysis</p>
                    <p className="pl-2">ZAP Security Scan</p>
                  </div>
                  <div className="mt-4 flex items-start gap-2">
                    <span className="text-primary">$</span>
                    <span className="text-gray-300">npm start subdomains example.com</span>
                  </div>
                  <div className="text-green-400 pl-4">
                    <p>✓ Found 42 subdomains</p>
                    <p>✓ Results saved to output.json</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 text-center">
                <a 
                  href="https://github.com/spideyctf/ReconWizard/tree/main/cli-app" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:text-primary/80 text-sm font-semibold transition-colors"
                >
                  View CLI Documentation →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ReconWizard AI Chatbot Section */}
      <div className="mt-16 relative z-10 animate-fade-in-up">
        <ReconWizardChatbot />
      </div>
    </main>
  );
};

export default NewHero;