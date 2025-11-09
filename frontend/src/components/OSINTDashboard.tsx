import React, { useState, useEffect } from 'react';
import { Shield, Globe, Database, Mail, AlertTriangle, CheckCircle, XCircle, Search, Loader, Filter, Calendar, Award, ExternalLink } from 'lucide-react';

interface OSINTStatus {
  crtsh: boolean;
  shodan: boolean;
  virustotal: boolean;
  hibp: boolean;
}

interface SubdomainEntry {
  subdomain: string;
  firstSeen: string;
  lastSeen: string;
  certificateCount: number;
  issuerNames: string[];
  hasExpiredCert: boolean;
  hasActiveCert: boolean;
}

interface CertificateDetail {
  id: number;
  certId: number;
  loggedAt: string;
  notBefore: string;
  notAfter: string;
  commonName: string;
  nameValue: string;
  issuerName: string;
  isExpired: boolean;
  isWildcard: boolean;
  daysUntilExpiry: number | null;
}

interface SubdomainStats {
  totalSubdomains: number;
  totalCertificates: number;
  activeSubdomains: number;
  expiredOnly: number;
  uniqueIssuers: number;
  wildcardCerts: number;
}

interface SubdomainResult {
  success: boolean;
  source: string;
  domain: string;
  queriedAt: string;
  stats: SubdomainStats;
  count: number;
  subdomains: SubdomainEntry[];
  certificates: CertificateDetail[];
}

interface ShodanService {
  port: number;
  protocol: string;
  product: string;
  version: string;
  banner: string;
  service: string;
  timestamp: string;
  http: {
    server: string;
    title: string;
    statusCode: number;
    location: string;
    robots: string;
    favicon: string | null;
  } | null;
  ssl: {
    versions: string[];
    cipher: string | null;
    cert: {
      subject: any;
      issuer: any;
      expired: boolean;
      expires: string;
      fingerprint: any;
    } | null;
  } | null;
  os: string | null;
  tags: string[];
}

interface ShodanVulnerability {
  cve: string;
  cvss: number;
  summary: string;
  verified: boolean;
}

interface ShodanStats {
  totalPorts: number;
  totalServices: number;
  httpServices: number;
  sslServices: number;
  vulnerabilityCount: number;
  criticalVulns: number;
  highVulns: number;
  mediumVulns: number;
  lowVulns: number;
}

interface ShodanResult {
  success: boolean;
  source: string;
  queriedAt: string;
  error?: string;
  data: {
    ip: string;
    hostnames: string[];
    domains: string[];
    organization: string;
    isp: string;
    asn: string;
    country: string;
    countryCode: string;
    city: string;
    region: string;
    postalCode: string;
    latitude: number | null;
    longitude: number | null;
    ports: number[];
    services: ShodanService[];
    operatingSystems: string[];
    technologies: string[];
    webServers: string[];
    vulnerabilities: ShodanVulnerability[];
    tags: string[];
    lastUpdate: string;
    statistics: ShodanStats;
  };
}

interface DNSRecord {
  value: string;
  ttl: number;
  timestamp: string | null;
}

interface WHOISInfo {
  registrar: string;
  creationDate: string | null;
  updatedDate: string | null;
  expirationDate: string | null;
  registrant: string;
  nameServers: string[];
}

interface SSLCertificate {
  issuer: string;
  subject: string;
  validFrom: string | null;
  validTo: string | null;
  serialNumber: string;
  thumbprint: string;
  version: string;
}

interface Category {
  vendor: string;
  category: string;
}

interface DetectionStats {
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
  timeout: number;
}

interface DetectionPercentages {
  malicious: string;
  suspicious: string;
  harmless: string;
  undetected: string;
}

interface Reputation {
  score: number;
  harmlessVotes: number;
  maliciousVotes: number;
}

interface Popularity {
  alexaRank: number | null;
  alexaTimestamp: string | null;
  ciscoUmbrellaRank: number | null;
  majesticRank: number | null;
}

interface VirusTotalStats {
  totalVendors: number;
  detectionRatio: string;
  lastAnalysisDate: string | null;
  totalSubdomains: number;
  totalCategories: number;
  totalDNSRecords: number;
  totalSSLCerts: number;
  communityScore: number;
}

interface VirusTotalResult {
  success: boolean;
  source: string;
  queriedAt: string;
  error?: string;
  data: {
    domain: string;
    whois: WHOISInfo;
    dnsRecords: {
      A: DNSRecord[];
      AAAA: DNSRecord[];
      MX: DNSRecord[];
      NS: DNSRecord[];
      TXT: DNSRecord[];
      CNAME: DNSRecord[];
    };
    detectionStats: DetectionStats;
    detectionPercentages: DetectionPercentages;
    categories: Category[];
    reputation: Reputation;
    sslCertificates: SSLCertificate[];
    popularity: Popularity;
    statistics: VirusTotalStats;
    jarmFingerprint: string | null;
    tags: string[];
    lastModificationDate: string | null;
  };
}

interface HaveIBeenPwnedResult {
  success: boolean;
  source: string;
  error?: string;
  email: string;
  breached: boolean;
  count: number;
  breaches: any[];
}

const OSINTDashboard: React.FC = () => {
  // Helper function to safely format dates
  const formatDate = (dateString: string | null | undefined, format: 'date' | 'datetime' = 'datetime'): string => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return format === 'date' ? date.toLocaleDateString() : date.toLocaleString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const [osintStatus, setOsintStatus] = useState<OSINTStatus>({
    crtsh: false,
    shodan: false,
    virustotal: false,
    hibp: false,
  });
  const [loading, setLoading] = useState(false);
  
  // Form states
  const [domain, setDomain] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [email, setEmail] = useState('');
  
  // Results states
  const [subdomainResult, setSubdomainResult] = useState<SubdomainResult | null>(null);
  const [shodanResult, setShodanResult] = useState<ShodanResult | null>(null);
  const [virusTotalResult, setVirusTotalResult] = useState<VirusTotalResult | null>(null);
  const [hibpResult, setHibpResult] = useState<HaveIBeenPwnedResult | null>(null);
  
  // Active tab state
  const [activeTab, setActiveTab] = useState<'subdomains' | 'shodan' | 'virustotal' | 'hibp' | 'comprehensive'>('subdomains');
  
  // Filter states for subdomain discovery
  const [showExpiredOnly, setShowExpiredOnly] = useState(false);
  const [showActiveOnly, setShowActiveOnly] = useState(false);
  const [subdomainSearch, setSubdomainSearch] = useState('');
  const [viewMode, setViewMode] = useState<'subdomains' | 'certificates'>('subdomains');
  
  // Filter states for Shodan
  const [shodanViewMode, setShodanViewMode] = useState<'overview' | 'services' | 'vulnerabilities'>('overview');
  const [portFilter, setPortFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');

  // Filter states for VirusTotal
  const [vtViewMode, setVtViewMode] = useState<'overview' | 'detections' | 'dns' | 'whois'>('overview');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dnsRecordFilter, setDnsRecordFilter] = useState<'all' | 'A' | 'AAAA' | 'MX' | 'NS' | 'TXT' | 'CNAME'>('all');

  useEffect(() => {
    fetchOSINTStatus();
  }, []);

  const fetchOSINTStatus = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/osint/status');
      const data = await response.json();
      setOsintStatus(data.sources);
    } catch (error) {
      console.error('Failed to fetch OSINT status:', error);
    }
  };

  const querySubdomains = async () => {
    if (!domain.trim()) {
      alert('Please enter a domain');
      return;
    }
    
    setLoading(true);
    setSubdomainResult(null);
    
    try {
      const response = await fetch(`http://localhost:3001/api/osint/crtsh/${domain}`);
      const data = await response.json();
      setSubdomainResult(data);
    } catch (error) {
      console.error('Subdomain query failed:', error);
      alert('Failed to query subdomains. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const queryShodan = async () => {
    if (!ipAddress.trim()) {
      alert('Please enter an IP address');
      return;
    }
    
    if (!osintStatus.shodan) {
      alert('Shodan API is not configured. Please add SHODAN_API_KEY to backend/.env');
      return;
    }
    
    setLoading(true);
    setShodanResult(null);
    
    try {
      const response = await fetch(`http://localhost:3001/api/osint/shodan/${ipAddress}`);
      const data = await response.json();
      setShodanResult(data);
    } catch (error) {
      console.error('Shodan query failed:', error);
      alert('Failed to query Shodan. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const queryVirusTotal = async () => {
    if (!domain.trim()) {
      alert('Please enter a domain');
      return;
    }
    
    if (!osintStatus.virustotal) {
      alert('VirusTotal API is not configured. Please add VIRUSTOTAL_API_KEY to backend/.env');
      return;
    }
    
    setLoading(true);
    setVirusTotalResult(null);
    
    try {
      const response = await fetch(`http://localhost:3001/api/osint/virustotal/${domain}`);
      const data = await response.json();
      setVirusTotalResult(data);
    } catch (error) {
      console.error('VirusTotal query failed:', error);
      alert('Failed to query VirusTotal. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const queryHIBP = async () => {
    if (!email.trim()) {
      alert('Please enter an email address');
      return;
    }
    
    setLoading(true);
    setHibpResult(null);
    
    try {
      const response = await fetch('http://localhost:3001/api/osint/hibp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      setHibpResult(data);
    } catch (error) {
      console.error('HIBP query failed:', error);
      alert('Failed to query HaveIBeenPwned. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const performComprehensiveScan = async () => {
    if (!domain.trim() && !ipAddress.trim() && !email.trim()) {
      alert('Please enter at least one target (domain, IP, or email)');
      return;
    }
    
    setLoading(true);
    setSubdomainResult(null);
    setShodanResult(null);
    setVirusTotalResult(null);
    setHibpResult(null);
    
    try {
      const target: any = {};
      if (domain.trim()) target.domain = domain;
      if (ipAddress.trim()) target.ip = ipAddress;
      if (email.trim()) target.emails = [email];
      
      const response = await fetch('http://localhost:3001/api/osint/scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ target }),
      });
      const data = await response.json();
      
      // Populate results from comprehensive scan
      if (data.results.subdomains) setSubdomainResult(data.results.subdomains);
      if (data.results.shodan) setShodanResult(data.results.shodan);
      if (data.results.virustotal) setVirusTotalResult(data.results.virustotal);
      if (data.results.breaches) setHibpResult(data.results.breaches);
      
    } catch (error) {
      console.error('Comprehensive scan failed:', error);
      alert('Failed to perform comprehensive scan. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black pt-24 pb-16">
      <div className="container mx-auto px-6">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-neon-green to-green-400 bg-clip-text text-transparent">
            OSINT Intelligence Dashboard
          </h1>
          <p className="text-gray-400 text-lg">
            Open Source Intelligence gathering from multiple sources
          </p>
        </div>

        {/* Status Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className={`p-4 rounded-lg border ${osintStatus.crtsh ? 'border-neon-green/50 bg-neon-green/5' : 'border-red-500/50 bg-red-500/5'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-neon-green" />
                <span className="font-semibold">crt.sh</span>
              </div>
              {osintStatus.crtsh ? (
                <CheckCircle className="w-5 h-5 text-neon-green" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">Certificate Transparency</p>
          </div>

          <div className={`p-4 rounded-lg border ${osintStatus.shodan ? 'border-neon-green/50 bg-neon-green/5' : 'border-red-500/50 bg-red-500/5'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-neon-green" />
                <span className="font-semibold">Shodan</span>
              </div>
              {osintStatus.shodan ? (
                <CheckCircle className="w-5 h-5 text-neon-green" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">Internet Device Scanner</p>
          </div>

          <div className={`p-4 rounded-lg border ${osintStatus.virustotal ? 'border-neon-green/50 bg-neon-green/5' : 'border-red-500/50 bg-red-500/5'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-neon-green" />
                <span className="font-semibold">VirusTotal</span>
              </div>
              {osintStatus.virustotal ? (
                <CheckCircle className="w-5 h-5 text-neon-green" />
              ) : (
                <XCircle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">Domain Reputation</p>
          </div>

          <div className={`p-4 rounded-lg border ${osintStatus.hibp ? 'border-neon-green/50 bg-neon-green/5' : 'border-yellow-500/50 bg-yellow-500/5'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-neon-green" />
                <span className="font-semibold">HIBP</span>
              </div>
              {osintStatus.hibp ? (
                <CheckCircle className="w-5 h-5 text-neon-green" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
              )}
            </div>
            <p className="text-xs text-gray-500 mt-2">Breach Detection</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-neon-green/20 pb-4">
          <button
            onClick={() => setActiveTab('subdomains')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'subdomains'
                ? 'bg-neon-green/20 text-neon-green border border-neon-green'
                : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-neon-green/50'
            }`}
          >
            Subdomain Discovery
          </button>
          <button
            onClick={() => setActiveTab('shodan')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'shodan'
                ? 'bg-neon-green/20 text-neon-green border border-neon-green'
                : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-neon-green/50'
            }`}
          >
            Shodan Scan
          </button>
          <button
            onClick={() => setActiveTab('virustotal')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'virustotal'
                ? 'bg-neon-green/20 text-neon-green border border-neon-green'
                : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-neon-green/50'
            }`}
          >
            VirusTotal Check
          </button>
          <button
            onClick={() => setActiveTab('hibp')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'hibp'
                ? 'bg-neon-green/20 text-neon-green border border-neon-green'
                : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-neon-green/50'
            }`}
          >
            Breach Check
          </button>
          <button
            onClick={() => setActiveTab('comprehensive')}
            className={`px-4 py-2 rounded-lg transition-all ${
              activeTab === 'comprehensive'
                ? 'bg-neon-green/20 text-neon-green border border-neon-green'
                : 'bg-gray-900 text-gray-400 border border-gray-800 hover:border-neon-green/50'
            }`}
          >
            Comprehensive Scan
          </button>
        </div>

        {/* Subdomain Discovery Tab */}
        {activeTab === 'subdomains' && (
          <div className="space-y-6">
            <div className="bg-gray-900/50 border border-neon-green/20 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-neon-green">Subdomain Discovery via Certificate Transparency</h2>
              <p className="text-gray-400 mb-6">
                Discover subdomains using SSL/TLS certificate transparency logs from crt.sh. Includes detailed certificate information, issuers, and expiration tracking.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="Enter domain (e.g., github.com)"
                  className="flex-1 px-4 py-3 bg-black border border-neon-green/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                  disabled={loading}
                  onKeyPress={(e) => e.key === 'Enter' && !loading && querySubdomains()}
                />
                <button
                  onClick={querySubdomains}
                  disabled={loading}
                  className="px-6 py-3 bg-neon-green text-black font-semibold rounded-lg hover:bg-neon-green/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Searching...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      <span>Search</span>
                    </>
                  )}
                </button>
              </div>

              {/* Loading State */}
              {loading && activeTab === 'subdomains' && (
                <div className="bg-black/50 border border-neon-green/30 rounded-lg p-12 text-center">
                  <Loader className="w-12 h-12 text-neon-green animate-spin mx-auto mb-4" />
                  <p className="text-neon-green font-semibold">Discovering subdomains...</p>
                  <p className="text-gray-400 text-sm mt-2">Querying certificate transparency logs</p>
                </div>
              )}

              {/* Error State */}
              {subdomainResult && !subdomainResult.success && !loading && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="text-red-400 font-bold text-lg mb-2">Query Failed</h4>
                      <p className="text-red-300">Failed to discover subdomains. The domain may not exist or have no certificate history.</p>
                      <p className="text-gray-400 text-sm mt-2">Source: {subdomainResult.source}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Success State */}
              {subdomainResult && subdomainResult.success && !loading && (
                <div className="space-y-6">
                  {/* Statistics Dashboard */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="bg-black/50 border border-neon-green/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-neon-green">{subdomainResult.stats.totalSubdomains}</div>
                      <div className="text-xs text-gray-400 mt-1">Total Subdomains</div>
                    </div>
                    <div className="bg-black/50 border border-green-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-green-400">{subdomainResult.stats.activeSubdomains}</div>
                      <div className="text-xs text-gray-400 mt-1">Active Certs</div>
                    </div>
                    <div className="bg-black/50 border border-red-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-red-400">{subdomainResult.stats.expiredOnly}</div>
                      <div className="text-xs text-gray-400 mt-1">Expired Only</div>
                    </div>
                    <div className="bg-black/50 border border-neon-green/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-neon-green">{subdomainResult.stats.totalCertificates}</div>
                      <div className="text-xs text-gray-400 mt-1">Total Certs</div>
                    </div>
                    <div className="bg-black/50 border border-purple-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-purple-400">{subdomainResult.stats.uniqueIssuers}</div>
                      <div className="text-xs text-gray-400 mt-1">Unique CAs</div>
                    </div>
                    <div className="bg-black/50 border border-yellow-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-yellow-400">{subdomainResult.stats.wildcardCerts}</div>
                      <div className="text-xs text-gray-400 mt-1">Wildcard Certs</div>
                    </div>
                  </div>

                  {/* View Mode Toggle & Filters */}
                  <div className="flex flex-wrap items-center gap-4 border-b border-neon-green/20 pb-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setViewMode('subdomains')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          viewMode === 'subdomains'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        Subdomains ({subdomainResult.stats.totalSubdomains})
                      </button>
                      <button
                        onClick={() => setViewMode('certificates')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          viewMode === 'certificates'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        Certificates ({subdomainResult.certificates.length})
                      </button>
                    </div>

                    {viewMode === 'subdomains' && (
                      <>
                        <div className="flex-1 min-w-[200px]">
                          <input
                            type="text"
                            value={subdomainSearch}
                            onChange={(e) => setSubdomainSearch(e.target.value)}
                            placeholder="Filter subdomains..."
                            className="w-full px-3 py-2 bg-black border border-neon-green/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-neon-green"
                          />
                        </div>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setShowActiveOnly(!showActiveOnly);
                              setShowExpiredOnly(false);
                            }}
                            className={`px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-all ${
                              showActiveOnly
                                ? 'bg-green-500/20 border border-green-500 text-green-400'
                                : 'bg-gray-900 border border-gray-700 text-gray-400 hover:border-green-500/50'
                            }`}
                          >
                            <Filter className="w-4 h-4" />
                            Active Only
                          </button>
                          <button
                            onClick={() => {
                              setShowExpiredOnly(!showExpiredOnly);
                              setShowActiveOnly(false);
                            }}
                            className={`px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-all ${
                              showExpiredOnly
                                ? 'bg-red-500/20 border border-red-500 text-red-400'
                                : 'bg-gray-900 border border-gray-700 text-gray-400 hover:border-red-500/50'
                            }`}
                          >
                            <Filter className="w-4 h-4" />
                            Expired Only
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Subdomains View */}
                  {viewMode === 'subdomains' && (
                    <div className="bg-black/50 border border-neon-green/30 rounded-lg overflow-hidden">
                      <div className="max-h-[600px] overflow-y-auto">
                        <table className="w-full">
                          <thead className="sticky top-0 bg-gray-900 border-b border-neon-green/30">
                            <tr>
                              <th className="text-left px-4 py-3 text-neon-green font-semibold text-sm">Subdomain</th>
                              <th className="text-center px-4 py-3 text-neon-green font-semibold text-sm">Status</th>
                              <th className="text-center px-4 py-3 text-neon-green font-semibold text-sm">Certs</th>
                              <th className="text-left px-4 py-3 text-neon-green font-semibold text-sm hidden md:table-cell">First Seen</th>
                              <th className="text-left px-4 py-3 text-neon-green font-semibold text-sm hidden lg:table-cell">Issuer(s)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {subdomainResult.subdomains
                              .filter(sub => {
                                if (showActiveOnly && !sub.hasActiveCert) return false;
                                if (showExpiredOnly && sub.hasActiveCert) return false;
                                if (subdomainSearch && !sub.subdomain.toLowerCase().includes(subdomainSearch.toLowerCase())) return false;
                                return true;
                              })
                              .map((sub, index) => (
                                <tr key={index} className="border-b border-gray-800 hover:bg-neon-green/5 transition-colors">
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <span className="text-white font-mono text-sm">{sub.subdomain}</span>
                                      <a
                                        href={`https://${sub.subdomain}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-neon-green hover:text-neon-green/70"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    {sub.hasActiveCert ? (
                                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-500/20 border border-green-500/50 rounded text-green-400 text-xs">
                                        <CheckCircle className="w-3 h-3" />
                                        Active
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-500/20 border border-red-500/50 rounded text-red-400 text-xs">
                                        <XCircle className="w-3 h-3" />
                                        Expired
                                      </span>
                                    )}
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    <span className="inline-flex items-center justify-center w-8 h-8 bg-neon-green/10 border border-neon-green/30 rounded-full text-neon-green text-sm font-semibold">
                                      {sub.certificateCount}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 hidden md:table-cell">
                                    <div className="flex items-center gap-2 text-gray-400 text-sm">
                                      <Calendar className="w-4 h-4" />
                                      {new Date(sub.firstSeen).toLocaleDateString()}
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 hidden lg:table-cell">
                                    <div className="flex flex-wrap gap-1">
                                      {sub.issuerNames.slice(0, 2).map((issuer, i) => {
                                        const shortName = issuer.split(',')[0].replace('CN=', '').replace(/"/g, '');
                                        return (
                                          <span
                                            key={i}
                                            className="inline-flex items-center gap-1 px-2 py-1 bg-purple-500/10 border border-purple-500/30 rounded text-purple-300 text-xs"
                                            title={issuer}
                                          >
                                            <Award className="w-3 h-3" />
                                            {shortName.length > 20 ? shortName.substring(0, 20) + '...' : shortName}
                                          </span>
                                        );
                                      })}
                                      {sub.issuerNames.length > 2 && (
                                        <span className="text-gray-500 text-xs">+{sub.issuerNames.length - 2}</span>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Certificates View */}
                  {viewMode === 'certificates' && (
                    <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                      <div className="max-h-[600px] overflow-y-auto space-y-3">
                        {subdomainResult.certificates.map((cert, index) => (
                          <div
                            key={index}
                            className={`border rounded-lg p-4 ${
                              cert.isExpired
                                ? 'bg-red-900/10 border-red-500/30'
                                : 'bg-gray-900/50 border-neon-green/20'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <h4 className="text-white font-semibold mb-1">{cert.commonName || cert.nameValue.split('\n')[0]}</h4>
                                <a
                                  href={`https://crt.sh/?id=${cert.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-neon-green text-xs hover:underline flex items-center gap-1"
                                >
                                  Certificate ID: {cert.id}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                {cert.isExpired ? (
                                  <span className="px-2 py-1 bg-red-500/20 border border-red-500 rounded text-red-400 text-xs font-semibold">
                                    EXPIRED
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 bg-green-500/20 border border-green-500 rounded text-green-400 text-xs font-semibold">
                                    ACTIVE
                                  </span>
                                )}
                                {cert.isWildcard && (
                                  <span className="px-2 py-1 bg-yellow-500/20 border border-yellow-500 rounded text-yellow-400 text-xs">
                                    WILDCARD
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                              <div>
                                <span className="text-gray-400">Valid From:</span>
                                <span className="ml-2 text-white">{new Date(cert.notBefore).toLocaleDateString()}</span>
                              </div>
                              <div>
                                <span className="text-gray-400">Valid Until:</span>
                                <span className={`ml-2 ${cert.isExpired ? 'text-red-400' : 'text-white'}`}>
                                  {new Date(cert.notAfter).toLocaleDateString()}
                                  {!cert.isExpired && cert.daysUntilExpiry !== null && (
                                    <span className="ml-1 text-gray-500">({cert.daysUntilExpiry} days)</span>
                                  )}
                                </span>
                              </div>
                              <div className="md:col-span-2">
                                <span className="text-gray-400">Issuer:</span>
                                <span className="ml-2 text-purple-300 text-xs">
                                  {cert.issuerName.split(',')[0].replace('CN=', '')}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="text-center text-gray-500 text-sm">
                    Queried at: {new Date(subdomainResult.queriedAt).toLocaleString()} • Source: {subdomainResult.source}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Shodan Tab */}
        {activeTab === 'shodan' && (
          <div className="space-y-6">
            <div className="bg-gray-900/50 border border-neon-green/20 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-neon-green">Shodan Internet Device Scanner</h2>
              <p className="text-gray-400 mb-6">
                Comprehensive infrastructure analysis including open ports, services, technologies, vulnerabilities, and geolocation data.
                {!osintStatus.shodan && (
                  <span className="block mt-2 text-red-400">⚠️ API key required. Add SHODAN_API_KEY to backend/.env</span>
                )}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <input
                  type="text"
                  value={ipAddress}
                  onChange={(e) => setIpAddress(e.target.value)}
                  placeholder="Enter IP address (e.g., 8.8.8.8, 1.1.1.1)"
                  className="flex-1 px-4 py-3 bg-black border border-neon-green/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                  disabled={loading || !osintStatus.shodan}
                  onKeyPress={(e) => e.key === 'Enter' && !loading && osintStatus.shodan && queryShodan()}
                />
                <button
                  onClick={queryShodan}
                  disabled={loading || !osintStatus.shodan}
                  className="px-6 py-3 bg-neon-green text-black font-semibold rounded-lg hover:bg-neon-green/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Scanning...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      <span>Scan</span>
                    </>
                  )}
                </button>
              </div>

              {/* Loading State */}
              {loading && activeTab === 'shodan' && (
                <div className="bg-black/50 border border-neon-green/30 rounded-lg p-12 text-center">
                  <Loader className="w-12 h-12 text-neon-green animate-spin mx-auto mb-4" />
                  <p className="text-neon-green font-semibold">Scanning infrastructure with Shodan...</p>
                  <p className="text-gray-400 text-sm mt-2">Analyzing ports, services, and vulnerabilities</p>
                </div>
              )}

              {/* Error State */}
              {shodanResult && !shodanResult.success && !loading && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="text-red-400 font-bold text-lg mb-2">Scan Failed</h4>
                      <p className="text-red-300">{shodanResult.error || 'Failed to scan IP address. The IP may not be indexed by Shodan or may be invalid.'}</p>
                      <p className="text-gray-400 text-sm mt-2">Source: {shodanResult.source}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Success State */}
              {shodanResult && shodanResult.success && shodanResult.data && !loading && (
                <div className="space-y-6">
                  {/* Statistics Dashboard */}
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div className="bg-black/50 border border-neon-green/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-neon-green">{shodanResult.data.statistics.totalPorts}</div>
                      <div className="text-xs text-gray-400 mt-1">Open Ports</div>
                    </div>
                    <div className="bg-black/50 border border-blue-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-blue-400">{shodanResult.data.statistics.totalServices}</div>
                      <div className="text-xs text-gray-400 mt-1">Services</div>
                    </div>
                    <div className="bg-black/50 border border-purple-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-purple-400">{shodanResult.data.technologies.length}</div>
                      <div className="text-xs text-gray-400 mt-1">Technologies</div>
                    </div>
                    <div className="bg-black/50 border border-yellow-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-yellow-400">{shodanResult.data.statistics.httpServices}</div>
                      <div className="text-xs text-gray-400 mt-1">HTTP Services</div>
                    </div>
                    <div className={`border rounded-lg p-4 text-center ${
                      shodanResult.data.statistics.vulnerabilityCount > 0
                        ? 'bg-red-900/20 border-red-500/30'
                        : 'bg-green-900/20 border-green-500/30'
                    }`}>
                      <div className={`text-3xl font-bold ${
                        shodanResult.data.statistics.vulnerabilityCount > 0 ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {shodanResult.data.statistics.vulnerabilityCount}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">CVEs</div>
                    </div>
                  </div>

                  {/* View Mode Toggle */}
                  <div className="flex flex-wrap items-center gap-4 border-b border-neon-green/20 pb-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShodanViewMode('overview')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          shodanViewMode === 'overview'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        Overview
                      </button>
                      <button
                        onClick={() => setShodanViewMode('services')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          shodanViewMode === 'services'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        Services ({shodanResult.data.statistics.totalServices})
                      </button>
                      <button
                        onClick={() => setShodanViewMode('vulnerabilities')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          shodanViewMode === 'vulnerabilities'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        Vulnerabilities ({shodanResult.data.statistics.vulnerabilityCount})
                      </button>
                    </div>

                    {shodanViewMode === 'services' && (
                      <div className="flex-1 min-w-[200px] flex gap-2">
                        <input
                          type="text"
                          value={portFilter}
                          onChange={(e) => setPortFilter(e.target.value)}
                          placeholder="Filter by port..."
                          className="flex-1 px-3 py-2 bg-black border border-neon-green/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-neon-green"
                        />
                        <input
                          type="text"
                          value={serviceFilter}
                          onChange={(e) => setServiceFilter(e.target.value)}
                          placeholder="Filter by service..."
                          className="flex-1 px-3 py-2 bg-black border border-neon-green/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-neon-green"
                        />
                      </div>
                    )}
                  </div>

                  {/* Overview View */}
                  {shodanViewMode === 'overview' && (
                    <div className="space-y-6">
                      {/* Basic Information */}
                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">Basic Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <span className="text-gray-400 text-sm">IP Address:</span>
                            <p className="text-white font-mono mt-1">{shodanResult.data.ip}</p>
                          </div>
                          {shodanResult.data.hostnames.length > 0 && (
                            <div>
                              <span className="text-gray-400 text-sm">Hostnames:</span>
                              <div className="mt-1">
                                {shodanResult.data.hostnames.map((hostname, i) => (
                                  <p key={i} className="text-white text-sm">{hostname}</p>
                                ))}
                              </div>
                            </div>
                          )}
                          {shodanResult.data.domains.length > 0 && (
                            <div>
                              <span className="text-gray-400 text-sm">Domains:</span>
                              <div className="mt-1">
                                {shodanResult.data.domains.map((domain, i) => (
                                  <p key={i} className="text-white text-sm">{domain}</p>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Organization & Network */}
                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">Organization & Network</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <span className="text-gray-400 text-sm">Organization:</span>
                            <p className="text-white mt-1">{shodanResult.data.organization}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-sm">ISP:</span>
                            <p className="text-white mt-1">{shodanResult.data.isp}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-sm">ASN:</span>
                            <p className="text-white font-mono mt-1">{shodanResult.data.asn}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-sm">Last Updated:</span>
                            <p className="text-white text-sm mt-1">{new Date(shodanResult.data.lastUpdate).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>

                      {/* Geographic Information */}
                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">Geographic Location</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <span className="text-gray-400 text-sm">Country:</span>
                            <p className="text-white mt-1">{shodanResult.data.country} ({shodanResult.data.countryCode})</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-sm">City:</span>
                            <p className="text-white mt-1">{shodanResult.data.city}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-sm">Region:</span>
                            <p className="text-white mt-1">{shodanResult.data.region || 'N/A'}</p>
                          </div>
                          {shodanResult.data.latitude && shodanResult.data.longitude && (
                            <div>
                              <span className="text-gray-400 text-sm">Coordinates:</span>
                              <p className="text-white font-mono text-sm mt-1">
                                {shodanResult.data.latitude.toFixed(4)}, {shodanResult.data.longitude.toFixed(4)}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Technology Stack */}
                      {shodanResult.data.technologies.length > 0 && (
                        <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                          <h4 className="text-lg font-bold text-neon-green mb-4">Technology Stack</h4>
                          <div className="flex flex-wrap gap-2">
                            {shodanResult.data.technologies.map((tech, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded text-purple-300 text-sm"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Operating Systems */}
                      {shodanResult.data.operatingSystems.length > 0 && (
                        <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                          <h4 className="text-lg font-bold text-neon-green mb-4">Operating Systems</h4>
                          <div className="flex flex-wrap gap-2">
                            {shodanResult.data.operatingSystems.map((os, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded text-blue-300 text-sm"
                              >
                                {os}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Open Ports Quick View */}
                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">Open Ports</h4>
                        <div className="flex flex-wrap gap-2">
                          {shodanResult.data.ports.map((port, index) => (
                            <span
                              key={index}
                              className="px-3 py-1 bg-neon-green/10 border border-neon-green/30 rounded text-neon-green font-mono text-sm"
                            >
                              {port}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Services View */}
                  {shodanViewMode === 'services' && (
                    <div className="bg-black/50 border border-neon-green/30 rounded-lg overflow-hidden">
                      <div className="max-h-[600px] overflow-y-auto">
                        <div className="space-y-4 p-6">
                          {shodanResult.data.services
                            .filter(service => {
                              if (portFilter && !service.port.toString().includes(portFilter)) return false;
                              if (serviceFilter && !service.product.toLowerCase().includes(serviceFilter.toLowerCase()) && !service.service.toLowerCase().includes(serviceFilter.toLowerCase())) return false;
                              return true;
                            })
                            .map((service, index) => (
                              <div key={index} className="border border-neon-green/20 rounded-lg p-4 bg-gray-900/30">
                                <div className="flex items-start justify-between mb-3">
                                  <div>
                                    <h5 className="text-white font-semibold text-lg">
                                      Port {service.port} / {service.protocol.toUpperCase()}
                                    </h5>
                                    <p className="text-gray-400 text-sm mt-1">{service.service}</p>
                                  </div>
                                  <div className="flex flex-col items-end gap-2">
                                    {service.http && (
                                      <span className="px-2 py-1 bg-green-500/20 border border-green-500 rounded text-green-400 text-xs">
                                        HTTP
                                      </span>
                                    )}
                                    {service.ssl && (
                                      <span className="px-2 py-1 bg-blue-500/20 border border-blue-500 rounded text-blue-400 text-xs">
                                        SSL/TLS
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm mb-3">
                                  <div>
                                    <span className="text-gray-400">Product:</span>
                                    <span className="ml-2 text-white">{service.product}</span>
                                  </div>
                                  {service.version && (
                                    <div>
                                      <span className="text-gray-400">Version:</span>
                                      <span className="ml-2 text-white">{service.version}</span>
                                    </div>
                                  )}
                                  {service.os && (
                                    <div>
                                      <span className="text-gray-400">OS:</span>
                                      <span className="ml-2 text-white">{service.os}</span>
                                    </div>
                                  )}
                                  <div>
                                    <span className="text-gray-400">Last Seen:</span>
                                    <span className="ml-2 text-white">{new Date(service.timestamp).toLocaleDateString()}</span>
                                  </div>
                                </div>

                                {service.http && (
                                  <div className="mb-3 p-3 bg-black/50 border border-green-500/20 rounded">
                                    <h6 className="text-green-400 font-semibold text-sm mb-2">HTTP Details</h6>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                      {service.http.server && (
                                        <div>
                                          <span className="text-gray-400">Server:</span>
                                          <span className="ml-2 text-white">{service.http.server}</span>
                                        </div>
                                      )}
                                      {service.http.title && (
                                        <div>
                                          <span className="text-gray-400">Title:</span>
                                          <span className="ml-2 text-white">{service.http.title}</span>
                                        </div>
                                      )}
                                      {service.http.statusCode && (
                                        <div>
                                          <span className="text-gray-400">Status:</span>
                                          <span className="ml-2 text-white">{service.http.statusCode}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {service.ssl && service.ssl.cert && (
                                  <div className="mb-3 p-3 bg-black/50 border border-blue-500/20 rounded">
                                    <h6 className="text-blue-400 font-semibold text-sm mb-2">SSL/TLS Certificate</h6>
                                    <div className="text-sm space-y-1">
                                      <div>
                                        <span className="text-gray-400">Expires:</span>
                                        <span className={`ml-2 ${service.ssl.cert.expired ? 'text-red-400' : 'text-white'}`}>
                                          {new Date(service.ssl.cert.expires).toLocaleDateString()}
                                          {service.ssl.cert.expired && ' (EXPIRED)'}
                                        </span>
                                      </div>
                                      {service.ssl.versions && service.ssl.versions.length > 0 && (
                                        <div>
                                          <span className="text-gray-400">Versions:</span>
                                          <span className="ml-2 text-white">{service.ssl.versions.join(', ')}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {service.banner && (
                                  <div className="p-3 bg-black/50 border border-gray-700 rounded">
                                    <h6 className="text-gray-400 font-semibold text-xs mb-2">Service Banner</h6>
                                    <pre className="text-xs text-gray-300 font-mono whitespace-pre-wrap break-all">
                                      {service.banner}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Vulnerabilities View */}
                  {shodanViewMode === 'vulnerabilities' && (
                    <div className="space-y-4">
                      {shodanResult.data.vulnerabilities.length === 0 ? (
                        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-8 text-center">
                          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                          <h4 className="text-green-400 font-bold text-xl">No Known Vulnerabilities</h4>
                          <p className="text-gray-400 mt-2">This host has no publicly known CVEs in Shodan's database.</p>
                        </div>
                      ) : (
                        <>
                          {/* Vulnerability Statistics */}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 text-center">
                              <div className="text-3xl font-bold text-red-400">{shodanResult.data.statistics.criticalVulns}</div>
                              <div className="text-xs text-gray-400 mt-1">Critical (9.0-10.0)</div>
                            </div>
                            <div className="bg-orange-900/20 border border-orange-500/30 rounded-lg p-4 text-center">
                              <div className="text-3xl font-bold text-orange-400">{shodanResult.data.statistics.highVulns}</div>
                              <div className="text-xs text-gray-400 mt-1">High (7.0-8.9)</div>
                            </div>
                            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 text-center">
                              <div className="text-3xl font-bold text-yellow-400">{shodanResult.data.statistics.mediumVulns}</div>
                              <div className="text-xs text-gray-400 mt-1">Medium (4.0-6.9)</div>
                            </div>
                            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 text-center">
                              <div className="text-3xl font-bold text-blue-400">{shodanResult.data.statistics.lowVulns}</div>
                              <div className="text-xs text-gray-400 mt-1">Low (0.0-3.9)</div>
                            </div>
                          </div>

                          {/* CVE List */}
                          <div className="space-y-3">
                            {shodanResult.data.vulnerabilities.map((vuln, index) => {
                              const severityColor = vuln.cvss >= 9.0 ? 'red' : vuln.cvss >= 7.0 ? 'orange' : vuln.cvss >= 4.0 ? 'yellow' : 'blue';
                              const severityLabel = vuln.cvss >= 9.0 ? 'CRITICAL' : vuln.cvss >= 7.0 ? 'HIGH' : vuln.cvss >= 4.0 ? 'MEDIUM' : 'LOW';
                              
                              return (
                                <div key={index} className={`border border-${severityColor}-500/30 rounded-lg p-4 bg-${severityColor}-900/10`}>
                                  <div className="flex items-start justify-between mb-3">
                                    <div>
                                      <a
                                        href={`https://nvd.nist.gov/vuln/detail/${vuln.cve}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-white font-semibold hover:underline flex items-center gap-2"
                                      >
                                        {vuln.cve}
                                        <ExternalLink className="w-4 h-4" />
                                      </a>
                                    </div>
                                    <div className="flex gap-2 items-center">
                                      {vuln.verified && (
                                        <span className="px-2 py-1 bg-neon-green/20 border border-neon-green rounded text-neon-green text-xs font-semibold">
                                          VERIFIED
                                        </span>
                                      )}
                                      <span className={`px-2 py-1 bg-${severityColor}-500/20 border border-${severityColor}-500 rounded text-${severityColor}-400 text-xs font-semibold`}>
                                        CVSS {vuln.cvss.toFixed(1)} - {severityLabel}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-gray-300 text-sm">{vuln.summary}</p>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  <div className="text-center text-gray-500 text-sm">
                    Queried at: {new Date(shodanResult.queriedAt).toLocaleString()} • Source: {shodanResult.source}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VirusTotal Tab */}
        {activeTab === 'virustotal' && (
          <div className="space-y-6">
            <div className="bg-gray-900/50 border border-neon-green/20 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-neon-green">VirusTotal Domain Intelligence</h2>
              <p className="text-gray-400 mb-6">
                Comprehensive domain analysis including WHOIS data, DNS records, security detections, SSL certificates, and threat intelligence.
                {!osintStatus.virustotal && (
                  <span className="block mt-2 text-red-400">⚠️ API key required. Add VIRUSTOTAL_API_KEY to backend/.env</span>
                )}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <input
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="Enter domain (e.g., google.com, microsoft.com)"
                  className="flex-1 px-4 py-3 bg-black border border-neon-green/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                  disabled={loading || !osintStatus.virustotal}
                  onKeyPress={(e) => e.key === 'Enter' && !loading && osintStatus.virustotal && queryVirusTotal()}
                />
                <button
                  onClick={queryVirusTotal}
                  disabled={loading || !osintStatus.virustotal}
                  className="px-6 py-3 bg-neon-green text-black font-semibold rounded-lg hover:bg-neon-green/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      <span>Analyze</span>
                    </>
                  )}
                </button>
              </div>

              {/* Loading State */}
              {loading && activeTab === 'virustotal' && (
                <div className="bg-black/50 border border-neon-green/30 rounded-lg p-12 text-center">
                  <Loader className="w-12 h-12 text-neon-green animate-spin mx-auto mb-4" />
                  <p className="text-neon-green font-semibold">Analyzing domain with VirusTotal...</p>
                  <p className="text-gray-400 text-sm mt-2">This may take a few seconds</p>
                </div>
              )}

              {/* Error State */}
              {virusTotalResult && !virusTotalResult.success && !loading && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="text-red-400 font-bold text-lg mb-2">Query Failed</h4>
                      <p className="text-red-300">{virusTotalResult.error || 'Failed to query VirusTotal. Please check your API key and try again.'}</p>
                      <p className="text-gray-400 text-sm mt-2">Source: {virusTotalResult.source}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Success State */}
              {virusTotalResult && virusTotalResult.success && virusTotalResult.data && virusTotalResult.data.detectionStats && !loading && (
                <div className="space-y-6">
                  {/* Statistics Dashboard */}
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
                    <div className={`border rounded-lg p-4 text-center ${
                      virusTotalResult.data.detectionStats.malicious > 0
                        ? 'bg-red-900/20 border-red-500/30'
                        : 'bg-green-900/20 border-green-500/30'
                    }`}>
                      <div className={`text-3xl font-bold ${
                        virusTotalResult.data.detectionStats.malicious > 0 ? 'text-red-400' : 'text-green-400'
                      }`}>
                        {virusTotalResult.data.statistics.detectionRatio}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">Detection Ratio</div>
                    </div>
                    <div className="bg-black/50 border border-blue-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-blue-400">{virusTotalResult.data.statistics.totalCategories}</div>
                      <div className="text-xs text-gray-400 mt-1">Categories</div>
                    </div>
                    <div className="bg-black/50 border border-purple-500/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-purple-400">{virusTotalResult.data.statistics.totalDNSRecords}</div>
                      <div className="text-xs text-gray-400 mt-1">DNS Records</div>
                    </div>
                    <div className="bg-black/50 border border-neon-green/30 rounded-lg p-4 text-center">
                      <div className="text-3xl font-bold text-neon-green">{virusTotalResult.data.reputation.score}</div>
                      <div className="text-xs text-gray-400 mt-1">Reputation</div>
                    </div>
                  </div>

                  {/* Security Alert */}
                  {virusTotalResult.data.detectionStats.malicious > 0 && (
                    <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
                      <h4 className="text-red-400 font-bold flex items-center gap-2 text-lg">
                        <AlertTriangle className="w-6 h-6" />
                        Security Warning
                      </h4>
                      <p className="text-red-300 mt-2">
                        This domain has been flagged as <strong>MALICIOUS</strong> by {virusTotalResult.data.detectionStats.malicious} security vendor(s) 
                        and <strong>SUSPICIOUS</strong> by {virusTotalResult.data.detectionStats.suspicious} vendor(s).
                      </p>
                    </div>
                  )}

                  {/* View Mode Toggle */}
                  <div className="flex flex-wrap items-center gap-4 border-b border-neon-green/20 pb-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => setVtViewMode('overview')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          vtViewMode === 'overview'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        Overview
                      </button>
                      <button
                        onClick={() => setVtViewMode('detections')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          vtViewMode === 'detections'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        Detections ({virusTotalResult.data.statistics.totalVendors})
                      </button>
                      <button
                        onClick={() => setVtViewMode('dns')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          vtViewMode === 'dns'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        DNS Records ({virusTotalResult.data.statistics.totalDNSRecords})
                      </button>
                      <button
                        onClick={() => setVtViewMode('whois')}
                        className={`px-4 py-2 rounded-lg transition-all ${
                          vtViewMode === 'whois'
                            ? 'bg-neon-green text-black font-semibold'
                            : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
                        }`}
                      >
                        WHOIS & SSL
                      </button>
                    </div>

                    {vtViewMode === 'detections' && (
                      <input
                        type="text"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        placeholder="Filter by vendor..."
                        className="flex-1 min-w-[200px] px-3 py-2 bg-black border border-neon-green/30 rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:border-neon-green"
                      />
                    )}

                    {vtViewMode === 'dns' && (
                      <select
                        value={dnsRecordFilter}
                        onChange={(e) => setDnsRecordFilter(e.target.value as any)}
                        className="px-3 py-2 bg-black border border-neon-green/30 rounded-lg text-white text-sm focus:outline-none focus:border-neon-green"
                      >
                        <option value="all">All DNS Records</option>
                        <option value="A">A Records</option>
                        <option value="AAAA">AAAA Records</option>
                        <option value="MX">MX Records</option>
                        <option value="NS">NS Records</option>
                        <option value="TXT">TXT Records</option>
                        <option value="CNAME">CNAME Records</option>
                      </select>
                    )}
                  </div>

                  {/* Overview View */}
                  {vtViewMode === 'overview' && (
                    <div className="space-y-6">
                      {/* Detection Summary */}
                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">Security Analysis</h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-red-400">{virusTotalResult.data.detectionStats.malicious}</div>
                            <div className="text-sm text-gray-400 mt-1">Malicious ({virusTotalResult.data.detectionPercentages.malicious}%)</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-yellow-400">{virusTotalResult.data.detectionStats.suspicious}</div>
                            <div className="text-sm text-gray-400 mt-1">Suspicious ({virusTotalResult.data.detectionPercentages.suspicious}%)</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-400">{virusTotalResult.data.detectionStats.harmless}</div>
                            <div className="text-sm text-gray-400 mt-1">Harmless ({virusTotalResult.data.detectionPercentages.harmless}%)</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-gray-400">{virusTotalResult.data.detectionStats.undetected}</div>
                            <div className="text-sm text-gray-400 mt-1">Undetected ({virusTotalResult.data.detectionPercentages.undetected}%)</div>
                          </div>
                        </div>
                      </div>

                      {/* Domain Basics */}
                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">Domain Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <span className="text-gray-400 text-sm">Domain:</span>
                            <p className="text-white font-mono mt-1">{virusTotalResult.data.domain}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-sm">Reputation Score:</span>
                            <p className={`font-bold mt-1 ${
                              virusTotalResult.data.reputation.score > 0 ? 'text-green-400' : 
                              virusTotalResult.data.reputation.score < 0 ? 'text-red-400' : 'text-gray-400'
                            }`}>
                              {virusTotalResult.data.reputation.score} 
                              ({virusTotalResult.data.reputation.harmlessVotes} 👍 / {virusTotalResult.data.reputation.maliciousVotes} 👎)
                            </p>
                          </div>
                          {virusTotalResult.data.statistics.lastAnalysisDate && (
                            <div>
                              <span className="text-gray-400 text-sm">Last Analysis:</span>
                              <p className="text-white text-sm mt-1">
                                {formatDate(virusTotalResult.data.statistics.lastAnalysisDate)}
                              </p>
                            </div>
                          )}
                          {virusTotalResult.data.whois.creationDate && (
                            <div>
                              <span className="text-gray-400 text-sm">Domain Age:</span>
                              <p className="text-white text-sm mt-1">
                                {formatDate(virusTotalResult.data.whois.creationDate, 'date')}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Categories */}
                      {virusTotalResult.data.categories.length > 0 && (
                        <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                          <h4 className="text-lg font-bold text-neon-green mb-4">Content Categories</h4>
                          <div className="flex flex-wrap gap-2">
                            {virusTotalResult.data.categories.slice(0, 15).map((cat, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-purple-500/10 border border-purple-500/30 rounded text-purple-300 text-sm"
                                title={cat.vendor}
                              >
                                {cat.category}
                              </span>
                            ))}
                            {virusTotalResult.data.categories.length > 15 && (
                              <span className="px-3 py-1 text-gray-400 text-sm">
                                +{virusTotalResult.data.categories.length - 15} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Popularity Rankings */}
                      {(virusTotalResult.data.popularity.alexaRank || virusTotalResult.data.popularity.ciscoUmbrellaRank || virusTotalResult.data.popularity.majesticRank) && (
                        <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                          <h4 className="text-lg font-bold text-neon-green mb-4">Popularity Rankings</h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {virusTotalResult.data.popularity.alexaRank && (
                              <div className="border border-neon-green/20 rounded p-3">
                                <div className="text-gray-400 text-sm">Alexa Rank</div>
                                <div className="text-neon-green font-bold text-xl mt-1">
                                  #{virusTotalResult.data.popularity.alexaRank.toLocaleString()}
                                </div>
                              </div>
                            )}
                            {virusTotalResult.data.popularity.ciscoUmbrellaRank && (
                              <div className="border border-blue-500/20 rounded p-3">
                                <div className="text-gray-400 text-sm">Cisco Umbrella</div>
                                <div className="text-blue-400 font-bold text-xl mt-1">
                                  #{virusTotalResult.data.popularity.ciscoUmbrellaRank.toLocaleString()}
                                </div>
                              </div>
                            )}
                            {virusTotalResult.data.popularity.majesticRank && (
                              <div className="border border-purple-500/20 rounded p-3">
                                <div className="text-gray-400 text-sm">Majestic</div>
                                <div className="text-purple-400 font-bold text-xl mt-1">
                                  #{virusTotalResult.data.popularity.majesticRank.toLocaleString()}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Tags */}
                      {virusTotalResult.data.tags.length > 0 && (
                        <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                          <h4 className="text-lg font-bold text-neon-green mb-4">Tags</h4>
                          <div className="flex flex-wrap gap-2">
                            {virusTotalResult.data.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-yellow-500/10 border border-yellow-500/30 rounded text-yellow-300 text-sm"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Detections View */}
                  {vtViewMode === 'detections' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 text-center">
                          <div className="text-3xl font-bold text-red-400">{virusTotalResult.data.detectionStats.malicious}</div>
                          <div className="text-xs text-gray-400 mt-1">Malicious</div>
                        </div>
                        <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 text-center">
                          <div className="text-3xl font-bold text-yellow-400">{virusTotalResult.data.detectionStats.suspicious}</div>
                          <div className="text-xs text-gray-400 mt-1">Suspicious</div>
                        </div>
                        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 text-center">
                          <div className="text-3xl font-bold text-green-400">{virusTotalResult.data.detectionStats.harmless}</div>
                          <div className="text-xs text-gray-400 mt-1">Harmless</div>
                        </div>
                        <div className="bg-gray-900/20 border border-gray-500/30 rounded-lg p-4 text-center">
                          <div className="text-3xl font-bold text-gray-400">{virusTotalResult.data.detectionStats.undetected}</div>
                          <div className="text-xs text-gray-400 mt-1">Undetected</div>
                        </div>
                      </div>

                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">Vendor Categories</h4>
                        <div className="max-h-[500px] overflow-y-auto">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {virusTotalResult.data.categories
                              .filter(cat => !categoryFilter || cat.vendor.toLowerCase().includes(categoryFilter.toLowerCase()) || cat.category.toLowerCase().includes(categoryFilter.toLowerCase()))
                              .map((cat, index) => (
                                <div key={index} className="border border-neon-green/20 rounded p-3 bg-gray-900/30">
                                  <div className="text-white font-semibold text-sm">{cat.vendor}</div>
                                  <div className="text-neon-green text-xs mt-1">{cat.category}</div>
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DNS View */}
                  {vtViewMode === 'dns' && (
                    <div className="space-y-4">
                      {Object.entries(virusTotalResult.data.dnsRecords)
                        .filter(([type]) => dnsRecordFilter === 'all' || type === dnsRecordFilter)
                        .filter(([_, records]) => records.length > 0)
                        .map(([type, records]) => (
                          <div key={type} className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                            <h4 className="text-lg font-bold text-neon-green mb-4 flex items-center gap-2">
                              {type} Records
                              <span className="text-sm font-normal text-gray-400">({records.length})</span>
                            </h4>
                            <div className="space-y-2">
                              {records.map((record, index) => (
                                <div key={index} className="border border-neon-green/20 rounded p-3 bg-gray-900/30">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex-1">
                                      <code className="text-white text-sm font-mono">{record.value}</code>
                                    </div>
                                    <div className="flex gap-3 text-xs text-gray-400">
                                      <span>TTL: {record.ttl}</span>
                                      {record.timestamp && (
                                        <span>{new Date(record.timestamp).toLocaleDateString()}</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* WHOIS & SSL View */}
                  {vtViewMode === 'whois' && (
                    <div className="space-y-6">
                      {/* WHOIS Information */}
                      <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                        <h4 className="text-lg font-bold text-neon-green mb-4">WHOIS Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <span className="text-gray-400 text-sm">Registrar:</span>
                            <p className="text-white mt-1">{virusTotalResult.data.whois.registrar}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-sm">Registrant:</span>
                            <p className="text-white mt-1">{virusTotalResult.data.whois.registrant}</p>
                          </div>
                          {virusTotalResult.data.whois.creationDate && (
                            <div>
                              <span className="text-gray-400 text-sm">Creation Date:</span>
                              <p className="text-white mt-1">{formatDate(virusTotalResult.data.whois.creationDate, 'date')}</p>
                            </div>
                          )}
                          {virusTotalResult.data.whois.updatedDate && (
                            <div>
                              <span className="text-gray-400 text-sm">Updated Date:</span>
                              <p className="text-white mt-1">{formatDate(virusTotalResult.data.whois.updatedDate, 'date')}</p>
                            </div>
                          )}
                          {virusTotalResult.data.whois.expirationDate && (
                            <div>
                              <span className="text-gray-400 text-sm">Expiration Date:</span>
                              <p className="text-white mt-1">{formatDate(virusTotalResult.data.whois.expirationDate, 'date')}</p>
                            </div>
                          )}
                        </div>
                        
                        {virusTotalResult.data.whois.nameServers.length > 0 && (
                          <div className="mt-4">
                            <span className="text-gray-400 text-sm">Name Servers:</span>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {virusTotalResult.data.whois.nameServers.map((ns, index) => (
                                <span
                                  key={index}
                                  className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 rounded text-blue-300 text-sm font-mono"
                                >
                                  {ns}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* SSL Certificates */}
                      {virusTotalResult.data.sslCertificates.length > 0 && (
                        <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                          <h4 className="text-lg font-bold text-neon-green mb-4">SSL/TLS Certificates</h4>
                          <div className="space-y-4">
                            {virusTotalResult.data.sslCertificates.map((cert, index) => (
                              <div key={index} className="border border-blue-500/30 rounded-lg p-4 bg-blue-900/10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                  <div>
                                    <span className="text-gray-400">Subject:</span>
                                    <p className="text-white mt-1">{cert.subject}</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-400">Issuer:</span>
                                    <p className="text-white mt-1">{cert.issuer}</p>
                                  </div>
                                  {cert.validFrom && (
                                    <div>
                                      <span className="text-gray-400">Valid From:</span>
                                      <p className="text-white mt-1">{formatDate(cert.validFrom, 'date')}</p>
                                    </div>
                                  )}
                                  {cert.validTo && (
                                    <div>
                                      <span className="text-gray-400">Valid To:</span>
                                      <p className="text-white mt-1">{formatDate(cert.validTo, 'date')}</p>
                                    </div>
                                  )}
                                  <div>
                                    <span className="text-gray-400">Serial Number:</span>
                                    <p className="text-white font-mono text-xs mt-1">{cert.serialNumber}</p>
                                  </div>
                                  <div>
                                    <span className="text-gray-400">Version:</span>
                                    <p className="text-white mt-1">{cert.version}</p>
                                  </div>
                                </div>
                                {cert.thumbprint && cert.thumbprint !== 'Unknown' && (
                                  <div className="mt-3">
                                    <span className="text-gray-400 text-sm">Thumbprint:</span>
                                    <p className="text-white font-mono text-xs mt-1 break-all">{cert.thumbprint}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* JARM Fingerprint */}
                      {virusTotalResult.data.jarmFingerprint && (
                        <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                          <h4 className="text-lg font-bold text-neon-green mb-4">JARM Fingerprint</h4>
                          <code className="text-white font-mono text-sm break-all">{virusTotalResult.data.jarmFingerprint}</code>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="text-center text-gray-500 text-sm">
                    Queried at: {formatDate(virusTotalResult.queriedAt)} • Source: {virusTotalResult.source}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* HaveIBeenPwned Tab */}
        {activeTab === 'hibp' && (
          <div className="space-y-6">
            <div className="bg-gray-900/50 border border-neon-green/20 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-neon-green">Email Breach Detection</h2>
              <p className="text-gray-400 mb-6">
                Check if an email address has been compromised in known data breaches using HaveIBeenPwned.
                {!osintStatus.hibp && (
                  <span className="block mt-2 text-yellow-400">⚠️ API key optional but recommended for rate limits</span>
                )}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="flex-1 px-4 py-3 bg-black border border-neon-green/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                  disabled={loading}
                  onKeyPress={(e) => e.key === 'Enter' && !loading && queryHIBP()}
                />
                <button
                  onClick={queryHIBP}
                  disabled={loading}
                  className="px-6 py-3 bg-neon-green text-black font-semibold rounded-lg hover:bg-neon-green/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Checking...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5" />
                      <span>Check</span>
                    </>
                  )}
                </button>
              </div>

              {/* Loading State */}
              {loading && activeTab === 'hibp' && (
                <div className="bg-black/50 border border-neon-green/30 rounded-lg p-12 text-center">
                  <Loader className="w-12 h-12 text-neon-green animate-spin mx-auto mb-4" />
                  <p className="text-neon-green font-semibold">Checking for data breaches...</p>
                  <p className="text-gray-400 text-sm mt-2">Searching HaveIBeenPwned database</p>
                </div>
              )}

              {/* Error State */}
              {hibpResult && !hibpResult.success && !loading && (
                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                    <div>
                      <h4 className="text-red-400 font-bold text-lg mb-2">Query Failed</h4>
                      <p className="text-red-300">{hibpResult.error || 'Failed to check email. Please verify the email address is valid.'}</p>
                      <p className="text-gray-400 text-sm mt-2">Source: {hibpResult.source}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Success State */}
              {hibpResult && hibpResult.success && !loading && (
                <div className={`border rounded-lg p-6 ${hibpResult.breached ? 'bg-red-900/20 border-red-500/30' : 'bg-green-900/20 border-green-500/30'}`}>
                  <h3 className={`text-xl font-bold mb-4 ${hibpResult.breached ? 'text-red-400' : 'text-green-400'}`}>
                    {hibpResult.breached ? 'Breaches Found!' : 'No Breaches Found'}
                  </h3>
                  
                  {hibpResult.breached ? (
                    <div className="space-y-4">
                      <p className="text-red-300">
                        This email address was found in <strong>{hibpResult.count}</strong> data breach(es).
                      </p>
                      
                      <div className="space-y-3">
                        {hibpResult.breaches.map((breach: any, index: number) => (
                          <div key={index} className="bg-black/30 border border-red-500/30 rounded p-4">
                            <h4 className="text-white font-bold mb-2">{breach.Name}</h4>
                            <p className="text-gray-400 text-sm mb-2">{breach.Description}</p>
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="px-2 py-1 bg-red-500/20 rounded text-red-300">
                                Date: {new Date(breach.BreachDate).toLocaleDateString()}
                              </span>
                              <span className="px-2 py-1 bg-red-500/20 rounded text-red-300">
                                Compromised: {breach.PwnCount?.toLocaleString()} accounts
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-green-300">
                      Good news! This email address has not been found in any known data breaches.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Comprehensive Scan Tab */}
        {activeTab === 'comprehensive' && (
          <div className="space-y-6">
            <div className="bg-gray-900/50 border border-neon-green/20 rounded-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-neon-green">Comprehensive OSINT Scan</h2>
              <p className="text-gray-400 mb-6">
                Run all available OSINT sources simultaneously for complete intelligence gathering.
              </p>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Domain</label>
                  <input
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="example.com"
                    className="w-full px-4 py-3 bg-black border border-neon-green/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                    disabled={loading}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">IP Address</label>
                  <input
                    type="text"
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                    placeholder="8.8.8.8"
                    className="w-full px-4 py-3 bg-black border border-neon-green/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                    disabled={loading}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full px-4 py-3 bg-black border border-neon-green/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-neon-green"
                    disabled={loading}
                  />
                </div>
                
                <button
                  onClick={performComprehensiveScan}
                  disabled={loading}
                  className="w-full px-6 py-4 bg-neon-green text-black font-bold text-lg rounded-lg hover:bg-neon-green/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? <Loader className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                  {loading ? 'Scanning All Sources...' : 'Start Comprehensive Scan'}
                </button>
              </div>

              {/* Display all results if available */}
              <div className="space-y-6">
                {subdomainResult && subdomainResult.success && (
                  <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-neon-green mb-3">Subdomains ({subdomainResult.count})</h3>
                    <div className="max-h-48 overflow-y-auto">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {subdomainResult.subdomains.slice(0, 10).map((sub, index) => (
                          <div key={index} className="px-3 py-2 bg-gray-900/50 border border-neon-green/20 rounded text-sm flex items-center justify-between">
                            <span className="font-mono">{sub.subdomain}</span>
                            {sub.hasActiveCert ? (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400" />
                            )}
                          </div>
                        ))}
                      </div>
                      {subdomainResult.count > 10 && (
                        <p className="text-gray-500 text-sm mt-2">... and {subdomainResult.count - 10} more</p>
                      )}
                    </div>
                  </div>
                )}

                {shodanResult && shodanResult.success && (
                  <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-neon-green mb-3">Shodan Results</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-sm">
                        <span className="text-gray-400">Organization:</span>
                        <span className="ml-2 text-white">{shodanResult.data.organization}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-400">Open Ports:</span>
                        <span className="ml-2 text-white font-mono">{shodanResult.data.ports.join(', ')}</span>
                      </div>
                    </div>
                  </div>
                )}

                {virusTotalResult && virusTotalResult.success && (
                  <div className="bg-black/50 border border-neon-green/30 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-neon-green mb-3">VirusTotal Analysis</h3>
                    <div className="flex gap-4">
                      <div className="text-sm">
                        <span className="text-green-400">Harmless: {virusTotalResult.data.detectionStats.harmless}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-yellow-400">Suspicious: {virusTotalResult.data.detectionStats.suspicious}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-red-400">Malicious: {virusTotalResult.data.detectionStats.malicious}</span>
                      </div>
                    </div>
                  </div>
                )}

                {hibpResult && (
                  <div className={`border rounded-lg p-6 ${hibpResult.breached ? 'bg-red-900/20 border-red-500/30' : 'bg-green-900/20 border-green-500/30'}`}>
                    <h3 className={`text-lg font-bold mb-3 ${hibpResult.breached ? 'text-red-400' : 'text-green-400'}`}>
                      Breach Status
                    </h3>
                    <p className={hibpResult.breached ? 'text-red-300' : 'text-green-300'}>
                      {hibpResult.breached 
                        ? `Found in ${hibpResult.count} breach(es)` 
                        : 'No breaches found'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OSINTDashboard;
