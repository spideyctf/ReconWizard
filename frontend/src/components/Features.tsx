import React from 'react';

const Features: React.FC = () => {
  const features = [
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      ),
      title: "Automated Reconnaissance Pipeline",
      description: "End-to-end workflow covering subdomain discovery, port scanning, WHOIS lookup, email harvesting, and vulnerability mapping. Runs modules in parallel for maximum speed and efficiency.",
      highlights: ["Single workflow automation", "Parallel processing", "Comprehensive coverage"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M22 9V7h-2V5c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2v-2h2v-2h-2v-2h2v-2h-2V9h2zm-4 10H4V5h14v14zM6 13h5v4H6zm6-6h4v3h-4zM6 7h5v5H6zm6 5h4v6h-4z"/>
        </svg>
      ),
      title: "Modular Design",
      description: "Pick and choose which reconnaissance modules to run. Easy integration of new modules and customizable workflows that adapt to your specific needs.",
      highlights: ["Choose your modules", "Easy integration", "Future-ready architecture"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ),
      title: "OSINT & API Integrations",
      description: "Collects intelligence from premium sources like Shodan, crt.sh, HaveIBeenPwned, and more. Combines public data with active scanning for comprehensive asset discovery.",
      highlights: ["Multiple data sources", "Public intelligence", "Comprehensive discovery"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      ),
      title: "Data Correlation Engine",
      description: "Automatically links subdomains, open ports, running services, and known vulnerabilities (CVEs). Ensures detection of complex attack surfaces and relationship mapping.",
      highlights: ["Automatic linking", "CVE mapping", "Attack surface analysis"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
      ),
      title: "Clean & Actionable Reports",
      description: "Generates organized, prioritized findings with Critical/Medium/Low risk classification. Exports to HTML, JSON, and CSV formats for analysis and sharing.",
      highlights: ["Risk prioritization", "Multiple formats", "Actionable insights"]
    },
    {
      icon: (
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
        </svg>
      ),
      title: "Fast & Beginner-Friendly",
      description: "Minimal setup required with focus on immediate results. Designed for students, CTF players, and security professionals with step-by-step guidance.",
      highlights: ["Minimal setup", "Immediate results", "Clear documentation"]
    }
  ];

  const benefits = [
    "Saves hours of manual reconnaissance work",
    "Avoids tedious data correlation tasks",
    "Easy for beginners, powerful for professionals",
    "Comprehensive attack surface mapping",
    "Automated vulnerability discovery",
    "Professional-grade reporting"
  ];

  const modules = [
    { name: "Subdomain Discovery", status: "Active" },
    { name: "Port Scanning", status: "Active" },
    { name: "CVE Mapping", status: "Active" },
    { name: "SSL Certificate Analysis", status: "Active" },
    { name: "Service Detection", status: "Coming Soon" },
    { name: "WHOIS Lookup", status: "Coming Soon" },
    { name: "Email Harvesting", status: "Coming Soon" },
    { name: "Directory Bruteforcing", status: "Coming Soon" },
    { name: "Technology Stack Detection", status: "Coming Soon" },
    { name: "Social Media OSINT", status: "Coming Soon" }
  ];

  return (
    <div className="bg-black relative overflow-hidden min-h-full">
      {/* Background grid */}
      <div 
        className="absolute inset-0 opacity-3"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0, 255, 65, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 255, 65, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      ></div>
      
      {/* Ambient glow effects */}
      <div className="absolute top-20 right-20 w-96 h-96 bg-primary/3 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-20 w-64 h-64 bg-primary/2 rounded-full blur-3xl"></div>

      <div className="relative z-10 px-4 sm:px-6 md:px-10 lg:px-20 xl:px-40 py-20">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            What Makes <span className="text-primary drop-shadow-[0_0_8px_rgba(0,255,65,0.6)]">ReconWizard</span> Different?
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            A comprehensive reconnaissance platform that automates the entire intelligence gathering process, 
            from discovery to vulnerability mapping, with professional-grade reporting.
          </p>
        </div>

        {/* Core Features Grid */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Core Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-gray-900/50 border border-primary/30 rounded-xl p-6 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 group"
              >
                <div className="text-primary mb-4 group-hover:drop-shadow-[0_0_8px_rgba(0,255,65,0.8)] transition-all duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-300 mb-4 leading-relaxed">{feature.description}</p>
                <div className="space-y-1">
                  {feature.highlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-center text-sm text-primary">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                      {highlight}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pipeline Diagram */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Reconnaissance Pipeline</h2>
          <div className="bg-gray-900/50 border border-primary/30 rounded-xl p-8 overflow-x-auto">
            <div className="flex items-center justify-between min-w-[800px]">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-3 mx-auto">
                  <span className="text-primary font-bold">1</span>
                </div>
                <div className="text-white font-medium">Input Target</div>
                <div className="text-gray-400 text-sm">Domain/IP</div>
              </div>
              <div className="text-primary">→</div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-3 mx-auto">
                  <span className="text-primary font-bold">2</span>
                </div>
                <div className="text-white font-medium">Discovery</div>
                <div className="text-gray-400 text-sm">Subdomains & Assets</div>
              </div>
              <div className="text-primary">→</div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-3 mx-auto">
                  <span className="text-primary font-bold">3</span>
                </div>
                <div className="text-white font-medium">Scanning</div>
                <div className="text-gray-400 text-sm">Ports & Services</div>
              </div>
              <div className="text-primary">→</div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-3 mx-auto">
                  <span className="text-primary font-bold">4</span>
                </div>
                <div className="text-white font-medium">Analysis</div>
                <div className="text-gray-400 text-sm">CVE Mapping</div>
              </div>
              <div className="text-primary">→</div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-3 mx-auto">
                  <span className="text-primary font-bold">5</span>
                </div>
                <div className="text-white font-medium">Reporting</div>
                <div className="text-gray-400 text-sm">Actionable Results</div>
              </div>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">How It Helps You</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <div 
                key={index}
                className="flex items-center p-4 bg-gray-900/30 border border-primary/20 rounded-lg hover:border-primary/40 transition-all duration-200"
              >
                <div className="w-3 h-3 bg-primary rounded-full mr-4 flex-shrink-0"></div>
                <span className="text-gray-300">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Security Modules */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Security Modules</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {modules.map((module, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-4 bg-gray-900/50 border border-primary/30 rounded-lg"
              >
                <span className="text-white font-medium">{module.name}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                  module.status === 'Active' 
                    ? 'bg-primary/10 text-primary border-primary/30' 
                    : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                }`}>
                  {module.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Target Audience */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Perfect For</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-20 h-20 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-4 mx-auto">
                <svg className="w-10 h-10 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14l9-5-9-5-9 5 9 5z"/>
                  <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Students</h3>
              <p className="text-gray-300">Learn cybersecurity concepts through hands-on reconnaissance</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-4 mx-auto">
                <svg className="w-10 h-10 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">CTF Players</h3>
              <p className="text-gray-300">Fast reconnaissance for competitive cybersecurity challenges</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-4 mx-auto">
                <svg className="w-10 h-10 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Security Professionals</h3>
              <p className="text-gray-300">Streamline reconnaissance workflows and penetration testing</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="bg-gray-900/50 border border-primary/30 rounded-xl p-12">
            <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Reconnaissance?</h2>
            <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
              Join thousands of security professionals, students, and CTF players who trust ReconWizard 
              for comprehensive attack surface discovery and vulnerability mapping.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-4 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 border border-primary/50">
                Start Reconnaissance
              </button>
              <button className="px-8 py-4 bg-transparent text-primary font-bold rounded-lg border-2 border-primary hover:bg-primary/10 transition-all duration-200">
                View Documentation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;