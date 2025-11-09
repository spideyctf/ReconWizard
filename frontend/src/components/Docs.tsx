import React, { useState } from 'react';

const Docs: React.FC = () => {
  const [activeSection, setActiveSection] = useState('introduction');

  const sections = [
    { id: 'introduction', title: 'Introduction', icon: '📖' },
    { id: 'quick-start', title: 'Quick Start', icon: '🚀' },
    { id: 'modules', title: 'Modules Explained', icon: '⚙️' },
    { id: 'features', title: 'Features & Options', icon: '🔧' },
    { id: 'reports', title: 'Output & Reports', icon: '📊' },
    { id: 'data-sources', title: 'Data Sources', icon: '🌐' },
    { id: 'faq', title: 'FAQ & Troubleshooting', icon: '❓' },
    { id: 'roadmap', title: 'Future Roadmap', icon: '🗺️' },
    { id: 'contact', title: 'Contact & Contribution', icon: '🤝' }
  ];

  const modules = [
    {
      name: 'Subdomain Discovery',
      status: 'Active',
      description: 'Automatically discovers subdomains using multiple techniques including DNS enumeration, certificate transparency logs, and web scraping.',
      techniques: ['DNS Brute Force', 'Certificate Transparency', 'Search Engine Dorking', 'Zone Transfer']
    },
    {
      name: 'Port Scanning',
      status: 'Active', 
      description: 'Fast and efficient port scanning to identify open services and potential attack vectors.',
      techniques: ['TCP Connect Scan', 'SYN Scan', 'UDP Scan', 'Service Version Detection']
    },
    {
      name: 'CVE Mapping',
      status: 'Active',
      description: 'Maps discovered services to known vulnerabilities using the CVE database for risk assessment.',
      techniques: ['Service Fingerprinting', 'Version Analysis', 'CVE Database Lookup', 'Risk Scoring']
    },
    {
      name: 'SSL Certificate Analysis',
      status: 'Active',
      description: 'Analyzes SSL/TLS certificates for security issues, expiration dates, and configuration problems.',
      techniques: ['Certificate Chain Validation', 'Cipher Suite Analysis', 'Protocol Support Check', 'Expiration Monitoring']
    },
    {
      name: 'WHOIS Lookup',
      status: 'Coming Soon',
      description: 'Gathers domain registration information, contact details, and administrative data.',
      techniques: ['Domain Registration Info', 'Contact Details', 'DNS Records', 'Historical Data']
    },
    {
      name: 'Email Harvesting',
      status: 'Coming Soon',
      description: 'Collects email addresses associated with the target domain from various sources.',
      techniques: ['Search Engine Harvesting', 'Social Media Mining', 'Website Crawling', 'OSINT Sources']
    }
  ];

  const faqs = [
    {
      question: 'What targets can I scan with ReconWizard?',
      answer: 'You can scan any publicly accessible domain or IP address. ReconWizard works with single domains, IP ranges, and subdomain lists. Always ensure you have permission to scan your targets.'
    },
    {
      question: 'How long does a typical scan take?',
      answer: 'Scan time varies based on target size and modules selected. A basic domain scan typically takes 2-5 minutes, while comprehensive scans with all modules can take 15-30 minutes.'
    },
    {
      question: 'What does the risk scoring mean?',
      answer: 'Risk scores are categorized as Critical (immediate attention required), High (should be fixed soon), Medium (potential security concern), and Low (minor issues or informational).'
    },
    {
      question: 'Can I export scan results?',
      answer: 'Yes! ReconWizard supports multiple export formats: HTML for visual reports, JSON for programmatic access, and CSV for spreadsheet analysis.'
    },
    {
      question: 'Do I need API keys for external services?',
      answer: 'Some advanced features require API keys (Shodan, VirusTotal, etc.) but basic functionality works without any external dependencies.'
    }
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'introduction':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Welcome to ReconWizard</h2>
            <p className="text-gray-300 text-lg leading-relaxed">
              ReconWizard is a comprehensive reconnaissance platform designed to automate the entire 
              intelligence gathering process for cybersecurity professionals, students, and CTF players.
            </p>
            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-3">What ReconWizard Does</h3>
              <ul className="space-y-2 text-gray-300">
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  Automates subdomain discovery and asset enumeration
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  Performs comprehensive port scanning and service detection
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  Maps discovered services to known vulnerabilities (CVEs)
                </li>
                <li className="flex items-start">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                  Generates professional, actionable security reports
                </li>
              </ul>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-900/30 border border-primary/20 rounded-lg p-4">
                <h4 className="text-lg font-bold text-white mb-2">Perfect For Students</h4>
                <p className="text-gray-400 text-sm">Learn cybersecurity through hands-on reconnaissance exercises</p>
              </div>
              <div className="bg-gray-900/30 border border-primary/20 rounded-lg p-4">
                <h4 className="text-lg font-bold text-white mb-2">CTF Players</h4>
                <p className="text-gray-400 text-sm">Fast, automated recon for competitive cybersecurity challenges</p>
              </div>
            </div>
          </div>
        );

      case 'quick-start':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Quick Start Guide</h2>
            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Web Interface (Available Now)</h3>
              <ol className="space-y-3 text-gray-300">
                <li className="flex items-start">
                  <span className="bg-primary text-black rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0">1</span>
                  Navigate to the WebAppRecon section
                </li>
                <li className="flex items-start">
                  <span className="bg-primary text-black rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0">2</span>
                  Enter your target domain or IP address
                </li>
                <li className="flex items-start">
                  <span className="bg-primary text-black rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0">3</span>
                  Select the modules you want to run
                </li>
                <li className="flex items-start">
                  <span className="bg-primary text-black rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0">4</span>
                  Click "Start Scan" and monitor progress
                </li>
                <li className="flex items-start">
                  <span className="bg-primary text-black rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5 flex-shrink-0">5</span>
                  Review results and export reports
                </li>
              </ol>
            </div>
            
            <div className="bg-gray-900/50 border border-yellow-500/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">CLI Tool (Coming Soon)</h3>
              <p className="text-gray-300 mb-4">The command-line interface will provide scriptable automation for advanced users:</p>
              <div className="bg-black/50 border border-gray-700 rounded-lg p-4 font-mono text-sm">
                <div className="text-gray-500"># Installation (Coming Soon)</div>
                <div className="text-gray-300">$ pip install reconwizard</div>
                <br />
                <div className="text-gray-500"># Basic scan</div>
                <div className="text-gray-300">$ reconwizard scan example.com</div>
                <br />
                <div className="text-gray-500"># Advanced scan with specific modules</div>
                <div className="text-gray-300">$ reconwizard scan example.com --modules subdomain,ports,cve</div>
                <br />
                <div className="text-gray-500"># Export results</div>
                <div className="text-gray-300">$ reconwizard scan example.com --output report.html</div>
              </div>
            </div>
          </div>
        );

      case 'modules':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Modules Explained</h2>
            <p className="text-gray-300 text-lg">
              ReconWizard uses a modular approach, allowing you to select specific reconnaissance 
              techniques based on your needs and time constraints.
            </p>
            <div className="grid gap-6">
              {modules.map((module, index) => (
                <div key={index} className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xl font-bold text-white">{module.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      module.status === 'Active' 
                        ? 'bg-primary/10 text-primary border-primary/30' 
                        : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                    }`}>
                      {module.status}
                    </span>
                  </div>
                  <p className="text-gray-300 mb-4">{module.description}</p>
                  <div>
                    <h4 className="text-sm font-medium text-gray-400 mb-2">Techniques Used:</h4>
                    <div className="flex flex-wrap gap-2">
                      {module.techniques.map((technique, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-800 text-gray-300 rounded text-xs">
                          {technique}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'features':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Features & Options</h2>
            
            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Scan Configuration</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Scan Modes</h4>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      <strong>Quick Scan:</strong> Basic subdomain and port discovery
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      <strong>Standard Scan:</strong> Comprehensive reconnaissance
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      <strong>Deep Scan:</strong> Extensive enumeration with all modules
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-lg font-medium text-white mb-2">Module Selection</h4>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Choose specific modules to run
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Adjust scan intensity and timing
                    </li>
                    <li className="flex items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                      Set custom timeout values
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Output Formats</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <h4 className="text-white font-medium mb-2">HTML Report</h4>
                  <p className="text-gray-400 text-sm">Visual, interactive report with charts and detailed findings. Perfect for presentations and executive summaries.</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <h4 className="text-white font-medium mb-2">JSON Export</h4>
                  <p className="text-gray-400 text-sm">Machine-readable format for integration with other tools and automated processing workflows.</p>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <h4 className="text-white font-medium mb-2">CSV Data</h4>
                  <p className="text-gray-400 text-sm">Spreadsheet-compatible format for data analysis, filtering, and custom reporting in Excel or similar tools.</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Output & Reports</h2>
            
            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Risk Scoring System</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
                  <div className="text-red-400 font-bold text-lg mb-2">CRITICAL</div>
                  <p className="text-gray-300 text-sm">Immediate attention required. High-impact vulnerabilities that pose significant security risk.</p>
                </div>
                <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 text-center">
                  <div className="text-orange-400 font-bold text-lg mb-2">HIGH</div>
                  <p className="text-gray-300 text-sm">Should be fixed soon. Important security issues that could lead to compromise.</p>
                </div>
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 text-center">
                  <div className="text-yellow-400 font-bold text-lg mb-2">MEDIUM</div>
                  <p className="text-gray-300 text-sm">Potential security concern. Issues that may be exploited under certain conditions.</p>
                </div>
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 text-center">
                  <div className="text-blue-400 font-bold text-lg mb-2">LOW</div>
                  <p className="text-gray-300 text-sm">Minor issues or informational findings. Good to address but not urgent.</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Sample Report Structure</h3>
              <div className="bg-black/50 border border-gray-700 rounded-lg p-4 font-mono text-sm">
                <div className="text-primary">📊 ReconWizard Scan Report</div>
                <div className="text-gray-400">Target: example.com</div>
                <div className="text-gray-400">Scan Date: 2025-10-10 14:30:22</div>
                <br />
                <div className="text-white">🎯 Executive Summary</div>
                <div className="text-gray-300">  • 15 subdomains discovered</div>
                <div className="text-gray-300">  • 8 open ports identified</div>
                <div className="text-gray-300">  • 3 critical vulnerabilities found</div>
                <br />
                <div className="text-white">🔍 Detailed Findings</div>
                <div className="text-red-400">  [CRITICAL] Outdated SSL certificate on mail.example.com</div>
                <div className="text-orange-400">  [HIGH] Open SSH port with weak configuration</div>
                <div className="text-yellow-400">  [MEDIUM] Directory listing enabled on staging subdomain</div>
              </div>
            </div>
          </div>
        );

      case 'data-sources':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Data Sources & Integrations</h2>
            <p className="text-gray-300 text-lg">
              ReconWizard combines multiple data sources to provide comprehensive intelligence gathering,
              mixing both OSINT (Open Source Intelligence) and active scanning techniques.
            </p>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">OSINT Sources</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">Certificate Transparency (crt.sh)</div>
                      <div className="text-gray-400 text-sm">Subdomain discovery via SSL certificates</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">Shodan (Optional)</div>
                      <div className="text-gray-400 text-sm">Internet-wide device and service scanning</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">VirusTotal (Optional)</div>
                      <div className="text-gray-400 text-sm">Domain reputation and historical data</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">HaveIBeenPwned (Optional)</div>
                      <div className="text-gray-400 text-sm">Email breach detection and monitoring</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Active Scanning</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">DNS Enumeration</div>
                      <div className="text-gray-400 text-sm">Direct DNS queries and zone transfers</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">Port Scanning</div>
                      <div className="text-gray-400 text-sm">TCP/UDP service discovery and fingerprinting</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">SSL/TLS Analysis</div>
                      <div className="text-gray-400 text-sm">Certificate validation and security testing</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary rounded-full mr-3"></div>
                    <div>
                      <div className="text-white font-medium">Service Detection</div>
                      <div className="text-gray-400 text-sm">Application and version identification</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Data Correlation Process</h3>
              <div className="flex items-center justify-between overflow-x-auto pb-4">
                <div className="text-center min-w-[120px]">
                  <div className="w-12 h-12 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-2 mx-auto">
                    <span className="text-primary text-xs">OSINT</span>
                  </div>
                  <div className="text-white text-sm">Gather Public Data</div>
                </div>
                <div className="text-primary mx-2">→</div>
                <div className="text-center min-w-[120px]">
                  <div className="w-12 h-12 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-2 mx-auto">
                    <span className="text-primary text-xs">SCAN</span>
                  </div>
                  <div className="text-white text-sm">Active Verification</div>
                </div>
                <div className="text-primary mx-2">→</div>
                <div className="text-center min-w-[120px]">
                  <div className="w-12 h-12 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-2 mx-auto">
                    <span className="text-primary text-xs">CVE</span>
                  </div>
                  <div className="text-white text-sm">Vulnerability Mapping</div>
                </div>
                <div className="text-primary mx-2">→</div>
                <div className="text-center min-w-[120px]">
                  <div className="w-12 h-12 bg-primary/20 border-2 border-primary rounded-full flex items-center justify-center mb-2 mx-auto">
                    <span className="text-primary text-xs">RISK</span>
                  </div>
                  <div className="text-white text-sm">Risk Assessment</div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'faq':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">FAQ & Troubleshooting</h2>
            
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                  <h3 className="text-lg font-bold text-white mb-3">{faq.question}</h3>
                  <p className="text-gray-300 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>

            <div className="bg-gray-900/50 border border-yellow-500/30 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">Common Troubleshooting</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-white font-medium mb-2">Network Issues</h4>
                  <ul className="space-y-2 text-gray-300 text-sm">
                    <li>• Check firewall settings if scans timeout</li>
                    <li>• Verify internet connectivity for OSINT sources</li>
                    <li>• Some corporate networks may block scanning</li>
                    <li>• Consider rate limiting for large scans</li>
                  </ul>
                </div>
                <div>
                  <h4 className="text-white font-medium mb-2">API Integration</h4>
                  <ul className="space-y-2 text-gray-300 text-sm">
                    <li>• Verify API keys are correctly configured</li>
                    <li>• Check API rate limits and quotas</li>
                    <li>• Some services require paid subscriptions</li>
                    <li>• Test API connectivity before major scans</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case 'roadmap':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Future Roadmap</h2>
            <p className="text-gray-300 text-lg">
              ReconWizard is continuously evolving. Here's what's planned for upcoming releases:
            </p>

            <div className="grid gap-6">
              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <span className="bg-primary text-black px-3 py-1 rounded-full text-sm font-bold mr-3">Q1 2026</span>
                  <h3 className="text-xl font-bold text-white">CLI Tool & Automation</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Command-line interface for scripting and automation
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Batch scanning capabilities for multiple targets
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    CI/CD pipeline integrations
                  </li>
                </ul>
              </div>

              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <span className="bg-yellow-500 text-black px-3 py-1 rounded-full text-sm font-bold mr-3">Q2 2026</span>
                  <h3 className="text-xl font-bold text-white">Advanced Modules</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    WHOIS lookup and domain intelligence
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Email harvesting and breach detection
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Technology stack detection and analysis
                  </li>
                </ul>
              </div>

              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-bold mr-3">Q3 2026</span>
                  <h3 className="text-xl font-bold text-white">Visualization & Gamification</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Interactive attack surface mapping
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Gamified CTF mode with scoring
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Real-time collaboration features
                  </li>
                </ul>
              </div>

              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold mr-3">Q4 2026</span>
                  <h3 className="text-xl font-bold text-white">Enterprise Features</h3>
                </div>
                <ul className="space-y-2 text-gray-300">
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Plugin architecture for custom modules
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Team collaboration and project management
                  </li>
                  <li className="flex items-center">
                    <div className="w-2 h-2 bg-primary rounded-full mr-3"></div>
                    Advanced reporting and analytics dashboard
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white mb-4">Contact & Contribution</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Get Support</h3>
                <div className="space-y-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center mr-4">
                      <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                    </div>
                    <div>
                      <div className="text-white font-medium">GitHub Repository</div>
                      <div className="text-gray-400 text-sm">github.com/reconwizard/reconwizard</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center mr-4">
                      <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                      </svg>
                    </div>
                    <div>
                      <div className="text-white font-medium">Community Support</div>
                      <div className="text-gray-400 text-sm">@reconwizard_tool</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center mr-4">
                      <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M0 4v16h24v-16h-24zm22 2l-10 6-10-6h20zm-22 12v-8.586l8.293 4.971 1.707-1.132-9-5.395v-0.858h2v1h18v-1h2v0.858l-9 5.395 1.707 1.132 8.293-4.971v8.586h-20z"/>
                      </svg>
                    </div>
                    <div>
                      <div className="text-white font-medium">Email Support</div>
                      <div className="text-gray-400 text-sm">support@reconwizard.io</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-6">
                <h3 className="text-xl font-bold text-white mb-4">Contribute</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-white font-medium mb-2">How to Contribute</h4>
                    <ul className="space-y-2 text-gray-300 text-sm">
                      <li className="flex items-start">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        Fork the repository and create feature branches
                      </li>
                      <li className="flex items-start">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        Submit pull requests with detailed descriptions
                      </li>
                      <li className="flex items-start">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        Report bugs and suggest new features
                      </li>
                      <li className="flex items-start">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        Improve documentation and tutorials
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-2">Development Areas</h4>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs border border-primary/30">New Modules</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs border border-primary/30">API Integrations</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs border border-primary/30">UI/UX Improvements</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs border border-primary/30">Performance</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs border border-primary/30">Documentation</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/50 border border-primary/30 rounded-lg p-8 text-center">
              <h3 className="text-2xl font-bold text-white mb-4">Join the ReconWizard Community</h3>
              <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                Whether you're a security professional, student, or CTF enthusiast, we welcome contributions 
                that help make reconnaissance more accessible and effective for everyone.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="px-6 py-3 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-all duration-200">
                  View on GitHub
                </button>
                <button className="px-6 py-3 bg-transparent text-primary font-bold rounded-lg border-2 border-primary hover:bg-primary/10 transition-all duration-200">
                  Join Discord
                </button>
              </div>
            </div>
          </div>
        );

      default:
        return <div>Section not found</div>;
    }
  };

  return (
    <div className="bg-black relative overflow-hidden min-h-full">
      {/* Background effects */}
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
      
      <div className="absolute top-20 right-20 w-96 h-96 bg-primary/3 rounded-full blur-3xl"></div>

      <div className="relative z-10 flex">
        {/* Sidebar Navigation */}
        <div className="w-80 min-h-screen bg-gray-900/50 border-r border-primary/30 p-6 sticky top-0">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Documentation</h1>
            <p className="text-gray-400 text-sm">Everything you need to know about ReconWizard</p>
          </div>
          
          <nav className="space-y-2">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 flex items-center ${
                  activeSection === section.id
                    ? 'bg-primary/10 text-primary border border-primary/30'
                    : 'text-gray-300 hover:text-primary hover:bg-primary/5'
                }`}
              >
                <span className="mr-3 text-lg">{section.icon}</span>
                {section.title}
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8 lg:p-12">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default Docs;