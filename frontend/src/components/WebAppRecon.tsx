import React, { useState, useEffect } from 'react';
import { PlusIcon }       from './Icons';

/* ---------- ZAP alert/response types ---------- */
interface ZapAlert {
  alert: string;
  url: string;
  riskdesc?: string;
  riskcode?: string;      // "3" high, "2" medium, "1" low, "0" info
  risk?: string;          // Alternative field name
  severity?: string;      // Alternative field name
  description?: string;
  solution?: string;
  [key: string]: any;     // Allow for other fields
}
interface ZapSite   { alerts: ZapAlert[] }
interface ZapAlertsResponse { site: ZapSite[] }

interface ReportData {
  totalVulnerabilities: number;
  high: number;
  medium: number;
  low: number;
  informational: number;
  details: ZapAlert[];
}

interface ScanProgress {
  status: 'starting' | 'in-progress' | 'succeeded' | 'failed';
  message: string;
  spiderProgress: number;
  activeScanProgress: number;
  report?: ZapAlertsResponse;
  targetUrl: string;
  scanId: string;
  timestamp: number;
}

/* -----------------------------------------------------------
   Web-Application VAPT view
----------------------------------------------------------- */
const WebAppRecon: React.FC = () => {
  /* ---- component state ---- */
  const [targetUrl,   setTargetUrl]   = useState('');
  const [loading,     setLoading]     = useState(false);
  const [scanId,      setScanId]      = useState<string>('');
  const [progress,    setProgress]    = useState<ScanProgress | null>(null);
  const [report,      setReport]      = useState<ReportData | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);
  const [downloadReportUrl, setDownloadReportUrl] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  /* ---- check for existing active scans on mount ---- */
  useEffect(() => {
    checkForActiveScans();
  }, []);

  const checkForActiveScans = () => {
    const activeScans = localStorage.getItem('vapt_active_scans');
    if (activeScans) {
      try {
        const scans: ScanProgress[] = JSON.parse(activeScans);
        const activeScan = scans.find(scan => 
          scan.status === 'starting' || scan.status === 'in-progress'
        );
        
        if (activeScan) {
          console.log('Found active scan:', activeScan);
          setScanId(activeScan.scanId);
          setTargetUrl(activeScan.targetUrl);
          setProgress(activeScan);
          
          // Resume polling for this scan
          startPolling(activeScan.scanId);
        }
      } catch (error) {
        console.error('Error parsing active scans:', error);
        localStorage.removeItem('vapt_active_scans');
      }
    }
  };

  const saveScanState = (scanData: ScanProgress) => {
    const existingScans = localStorage.getItem('vapt_active_scans');
    let scans: ScanProgress[] = [];
    
    if (existingScans) {
      try {
        scans = JSON.parse(existingScans);
      } catch (error) {
        scans = [];
      }
    }
    
    // Remove old scans (older than 1 hour)
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    scans = scans.filter(scan => scan.timestamp > oneHourAgo);
    
    // Add or update current scan
    const existingIndex = scans.findIndex(scan => scan.scanId === scanData.scanId);
    if (existingIndex >= 0) {
      scans[existingIndex] = scanData;
    } else {
      scans.push(scanData);
    }
    
    localStorage.setItem('vapt_active_scans', JSON.stringify(scans));
  };

  const removeScanState = (scanId: string) => {
    const existingScans = localStorage.getItem('vapt_active_scans');
    if (existingScans) {
      try {
        let scans: ScanProgress[] = JSON.parse(existingScans);
        scans = scans.filter(scan => scan.scanId !== scanId);
        localStorage.setItem('vapt_active_scans', JSON.stringify(scans));
      } catch (error) {
        console.error('Error removing scan state:', error);
      }
    }
  };

  /* ---- generate PDF report ---- */
  const generatePDFReport = async (targetUrl: string) => {
    try {
      console.log('🔄 Generating PDF report for:', targetUrl);
      
      const response = await fetch('http://localhost:3001/api/zap/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ targetUrl })
      });

      console.log('📡 PDF generation response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ PDF generation failed:', response.status, errorText);
        throw new Error(`Failed to generate PDF report: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      console.log('📄 PDF generation response data:', data);
      
      if (data.success && data.reportPath) {
        console.log('✅ PDF report generated successfully:', data.reportPath);
        setDownloadReportUrl(data.reportPath);
        console.log('🔗 Download URL set to:', data.reportPath);
      } else {
        console.error('❌ PDF generation response indicates failure:', data);
        throw new Error(data.message || 'Failed to generate PDF report');
      }
    } catch (error) {
      console.error('❌ Error generating PDF report:', error);
      // Show error to user for debugging
      alert(`PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  /* ---- start scan ---- */
  const startScan = async () => {
    try {
      setLoading(true);
      setProgress(null);
      setReport(null);
      setScanId('');
      setDownloadReportUrl(null);
      setSeverityFilter('all'); // Reset filter for new scan

      const resp = await fetch('http://localhost:3001/api/start-scan', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ targetUrl })
      });

      if (!resp.ok) throw new Error('Scan failed to start');
      const data = await resp.json();

      if (data.scanId) {
        setScanId(data.scanId);
        const initialProgress: ScanProgress = {
          status: 'starting', 
          message: 'Initializing ZAP scan...',
          spiderProgress: 0,
          activeScanProgress: 0,
          targetUrl: targetUrl,
          scanId: data.scanId,
          timestamp: Date.now()
        };
        setProgress(initialProgress);
        saveScanState(initialProgress);
        
        // Start polling for progress updates
        startPolling(data.scanId);
      } else {
        throw new Error('No scan ID received');
      }
    } catch (err) {
      console.error(err);
      setProgress({ 
        status: 'failed', 
        message: 'Error starting scan: ' + (err as Error).message,
        spiderProgress: 0,
        activeScanProgress: 0,
        targetUrl: targetUrl,
        scanId: '',
        timestamp: Date.now()
      });
    } finally {
      setLoading(false);
    }
  };

  /* ---- polling for progress updates ---- */
  const startPolling = (id: string) => {
    const interval = setInterval(async () => {
      try {
        const resp = await fetch(`http://localhost:3001/api/scan-status/${id}`);
        if (!resp.ok) throw new Error('Failed to get scan status');
        
        const progressData: ScanProgress = await resp.json();
        
        // Add our persistent data
        const fullProgressData: ScanProgress = {
          ...progressData,
          targetUrl: targetUrl,
          scanId: id,
          timestamp: Date.now()
        };
        
        setProgress(fullProgressData);
        saveScanState(fullProgressData);
        
        // If scan completed, stop polling and process results
        if (progressData.status === 'succeeded' && progressData.report) {
          clearInterval(interval);
          setPollingInterval(null);
          removeScanState(id);
          
          // Process the report
          const zap: ZapAlertsResponse = progressData.report;
          const all: ZapAlert[] = zap.site.flatMap(s => s.alerts);

          // Count vulnerabilities by severity
          let high = 0, medium = 0, low = 0, info = 0;
          
          console.log('Processing alerts for severity counting:', all.length, 'alerts');
          
          all.forEach((alert, index) => {
            const riskCode = alert.riskcode || alert.risk || alert.severity;
            const riskDesc = (alert.riskdesc || alert.risk || alert.severity || '').toLowerCase();
            
            console.log(`Alert ${index + 1}:`, {
              riskCode,
              riskDesc,
              alert: alert.alert,
              allFields: Object.keys(alert)
            });
            
            // Check numeric codes first (convert to string for comparison)
            const riskCodeStr = String(riskCode);
            if (riskCodeStr === '3') {
              high++;
              console.log('  -> Counted as HIGH (numeric 3)');
            } else if (riskCodeStr === '2') {
              medium++;
              console.log('  -> Counted as MEDIUM (numeric 2)');
            } else if (riskCodeStr === '1') {
              low++;
              console.log('  -> Counted as LOW (numeric 1)');
            } else if (riskCodeStr === '0') {
              info++;
              console.log('  -> Counted as INFO (numeric 0)');
            }
            // Then check text descriptions
            else if (riskDesc.includes('high')) {
              high++;
              console.log('  -> Counted as HIGH (text contains "high")');
            } else if (riskDesc.includes('medium')) {
              medium++;
              console.log('  -> Counted as MEDIUM (text contains "medium")');
            } else if (riskDesc.includes('low')) {
              low++;
              console.log('  -> Counted as LOW (text contains "low")');
            } else if (riskDesc.includes('info')) {
              info++;
              console.log('  -> Counted as INFO (text contains "info")');
            }
            // If no clear match, count as info
            else {
              info++;
              console.log('  -> Counted as INFO (no clear match)');
            }
          });
          
          console.log('Final counts:', { high, medium, low, info, total: all.length });

          setReport({
            totalVulnerabilities: all.length,
            high: high,
            medium: medium,
            low: low,
            informational: info,
            details: all
          });

          // Generate PDF report after scan completion
          generatePDFReport(targetUrl);
        } else if (progressData.status === 'failed') {
          clearInterval(interval);
          setPollingInterval(null);
          removeScanState(id);
        }
      } catch (err) {
        console.error('Error polling scan status:', err);
      }
    }, 2000); // Poll every 2 seconds
    
    setPollingInterval(interval);
  };

  /* ---- cleanup on unmount ---- */
  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

  /* ---- filter alerts by severity ---- */
  const getFilteredAlerts = () => {
    if (!report || !report.details) return [];
    
    if (severityFilter === 'all') return report.details;
    
    return report.details.filter(alert => {
      const riskCode = alert.riskcode || alert.risk || alert.severity;
      const riskDesc = alert.riskdesc || alert.risk || alert.severity || '';
      
      switch (severityFilter) {
        case 'high':
          return riskCode === '3' || riskCode === 'High' || riskDesc.toLowerCase().includes('high');
        case 'medium':
          return riskCode === '2' || riskCode === 'Medium' || riskDesc.toLowerCase().includes('medium');
        case 'low':
          return riskCode === '1' || riskCode === 'Low' || riskDesc.toLowerCase().includes('low');
        case 'info':
          return riskCode === '0' || riskCode === 'Info' || riskDesc.toLowerCase().includes('info');
        default:
          return true;
      }
    });
  };

  const filteredAlerts = getFilteredAlerts();

  /* ---------- UI ---------- */
  return (
    <div className="px-4 sm:px-6 md:px-10 lg:px-20 xl:px-40 py-10 bg-black relative overflow-hidden min-h-full">
      {/* Subtle grid background */}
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
      <div className="absolute top-40 right-40 w-96 h-96 bg-primary/3 rounded-full blur-3xl"></div>
      
      {/* Header ------------------------------------------------ */}
      <div className="flex items-center justify-between mb-8 relative z-10">
        <h2 className="text-3xl font-bold text-white">
          WebApp<span className="text-primary">Recon</span>
        </h2>
        <button className="px-6 py-3 rounded-lg bg-primary text-black font-bold text-sm hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 border border-primary/50 flex items-center space-x-2">
          <PlusIcon />
          <span>New Recon Scan</span>
        </button>
      </div>

      {/* Scan configuration card ------------------------------ */}
      <div className="rounded-xl border border-primary/30 bg-black/40 backdrop-blur-sm p-6 shadow-lg shadow-primary/10 mb-6 relative z-10">
        <h3 className="text-lg font-semibold text-white mb-4">Scan Configuration</h3>

        <label className="block text-gray-300 text-sm font-medium mb-2">
          Target URL
        </label>
        <input
          className="w-full bg-black/60 border border-primary/30 rounded-lg px-4 py-3
                     text-white placeholder-gray-400 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-200"
          type="url"
          placeholder="https://example.com"
          value={targetUrl}
          onChange={e => setTargetUrl(e.target.value)}
        />

        <div className="flex items-center space-x-3 mt-6">
          <button
            className={`px-6 py-3 rounded-lg bg-primary text-black font-bold text-sm hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 border border-primary/50 flex items-center space-x-2
                       ${loading || !targetUrl.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={loading || !targetUrl.trim()}
            onClick={startScan}
          >
            <PlusIcon />
            <span>{loading ? 'Starting Recon…' : 'Start Scan'}</span>
          </button>
        </div>
      </div>

      {/* Progress Section ------------------------------------- */}
      {progress && (
        <div className="rounded-xl border border-primary/30 bg-black/40 backdrop-blur-sm p-6 shadow-lg shadow-primary/10 mb-6 relative z-10">
          <h3 className="text-lg font-semibold text-white mb-4">Scan Progress</h3>
          
          <div className="mb-4">
            <p className="text-gray-300 mb-2">{progress.message}</p>
            <p className="text-sm text-gray-400">Target: {progress.targetUrl}</p>
          </div>

          {/* Spider Scan Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-300 mb-2">
              <span>Discovery Phase</span>
              <span>{progress.spiderProgress}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3 border border-primary/20">
              <div 
                className="bg-gradient-to-r from-primary to-primary/80 h-3 rounded-full transition-all duration-500 shadow-sm shadow-primary/30"
                style={{ width: `${progress.spiderProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Active Scan Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-300 mb-2">
              <span>Vulnerability Scan</span>
              <span>{progress.activeScanProgress}%</span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3 border border-primary/20">
              <div 
                className="bg-gradient-to-r from-primary to-green-400 h-3 rounded-full transition-all duration-500 shadow-sm shadow-primary/30"
                style={{ width: `${progress.activeScanProgress}%` }}
              ></div>
            </div>
          </div>

          {/* Status Indicator */}
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full shadow-sm ${
              progress.status === 'failed' ? 'bg-red-500 shadow-red-500/50' :
              progress.status === 'succeeded' ? 'bg-primary shadow-primary/50' :
              'bg-yellow-500 animate-pulse shadow-yellow-500/50'
            }`}></div>
            <span className={`text-sm font-medium ${
              progress.status === 'failed' ? 'text-red-400' :
              progress.status === 'succeeded' ? 'text-primary' :
              'text-yellow-400'
            }`}>
              {progress.status === 'failed' ? 'Scan Failed' :
               progress.status === 'succeeded' ? 'Scan Completed' :
               'Scanning in Progress'}
            </span>
          </div>
        </div>
      )}

      {/* Results ---------------------------------------------- */}
      {report && (
        <div className="rounded-xl border border-primary/30 bg-black/40 backdrop-blur-sm p-6 shadow-lg shadow-primary/10 relative z-10">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-white">Recon Results</h3>
            <div className="flex items-center gap-4">
              {/* Debug info - remove in production */}
              {process.env.NODE_ENV === 'development' && (
                <div className="text-xs text-gray-400">
                  PDF URL: {downloadReportUrl || 'Not set'}
                </div>
              )}
              {downloadReportUrl ? (
                <a
                  href={`http://localhost:3001/api/zap/download-pdf-report?reportPath=${encodeURIComponent(downloadReportUrl)}`}
                  download="ReconWizard Report.pdf"
                  className="inline-flex items-center px-4 py-2 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/30"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download PDF Report
                </a>
              ) : (
                <div className="text-sm text-gray-400 px-4 py-2 bg-primary/10 rounded-lg border border-primary/30">
                  Generating report...
                </div>
              )}
            </div>
          </div>

          {/* summary tiles */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            {[
              { label: 'Total',     value: report.totalVulnerabilities,  colour: 'primary' },
              { label: 'Critical',  value: report.high,   colour: 'red' },
              { label: 'High',      value: report.medium, colour: 'yellow' },
              { label: 'Medium',    value: report.low,    colour: 'blue' },
              { label: 'Low',       value: report.informational, colour: 'gray' },
            ].map((t, i) => (
              <div key={i} className="text-center p-4 bg-black/60 border border-primary/20 rounded-lg backdrop-blur-sm shadow-sm hover:border-primary/40 transition-colors">
                <p className={`text-2xl font-bold ${
                  t.colour === 'primary' ? 'text-primary' : 
                  t.colour === 'red' ? 'text-red-400' : 
                  t.colour === 'yellow' ? 'text-yellow-400' : 
                  t.colour === 'blue' ? 'text-blue-400' : 
                  'text-gray-400'
                }`}>{t.value}</p>
                <p className="text-gray-300 text-sm font-medium">{t.label}</p>
              </div>
            ))}
          </div>

          {/* detailed table */}
          {report.details.length > 0 ? (
            <>
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-md font-semibold text-white">
                  Detailed Findings ({filteredAlerts.length} of {report.details.length} alerts)
                </h4>
                
                {/* Severity Filter */}
                <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                  <label className="text-sm font-medium text-gray-300">Filter by severity:</label>
                  
                  {/* Filter Buttons */}
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: 'all', label: 'All', count: report.details.length, color: 'primary' },
                      { value: 'high', label: 'Critical', count: report.high, color: 'red' },
                      { value: 'medium', label: 'High', count: report.medium, color: 'yellow' },
                      { value: 'low', label: 'Medium', count: report.low, color: 'blue' },
                      { value: 'info', label: 'Low', count: report.informational, color: 'gray' }
                    ].map((filter) => (
                      <button
                        key={filter.value}
                        onClick={() => setSeverityFilter(filter.value)}
                        className={`px-3 py-1 text-xs font-medium rounded-lg transition-all duration-200 border ${
                          severityFilter === filter.value
                            ? filter.color === 'primary' ? 'bg-primary text-black border-primary shadow-lg shadow-primary/30'
                            : filter.color === 'red' ? 'bg-red-500 text-white border-red-500 shadow-lg shadow-red-500/30'
                            : filter.color === 'yellow' ? 'bg-yellow-500 text-black border-yellow-500 shadow-lg shadow-yellow-500/30'
                            : filter.color === 'blue' ? 'bg-blue-500 text-white border-blue-500 shadow-lg shadow-blue-500/30'
                            : 'bg-gray-600 text-white border-gray-600'
                            : filter.color === 'primary' ? 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20'
                            : filter.color === 'red' ? 'bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20'
                            : filter.color === 'yellow' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/20'
                            : filter.color === 'blue' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30 hover:bg-blue-500/20'
                            : 'bg-gray-500/10 text-gray-400 border-gray-500/30 hover:bg-gray-500/20'
                        }`}
                      >
                        {filter.label} ({filter.count})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Debug info - remove this in production */}
              {process.env.NODE_ENV === 'development' && report.details.length > 0 && (
                <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded text-xs text-gray-600 dark:text-gray-300">
                  <strong>Debug - First alert fields:</strong> {Object.keys(report.details[0]).join(', ')}
                  <br />
                  <strong>Sample alert data:</strong> {JSON.stringify(report.details[0], null, 2)}
                </div>
              )}
              <div className="overflow-x-auto rounded-lg border border-primary/20">
                <table className="w-full text-sm bg-black/40">
                  <thead>
                    <tr className="border-b border-primary/20 bg-primary/5">
                      <th className="text-left py-3 px-4 text-primary font-medium">Alert Name</th>
                      <th className="text-left py-3 px-4 text-primary font-medium">URL</th>
                      <th className="text-left py-3 px-4 text-primary font-medium">Severity</th>
                      <th className="text-left py-3 px-4 text-primary font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAlerts.map((alert, idx) => (
                      <tr key={idx} className="border-b border-primary/10 hover:bg-primary/5 transition-colors">
                        <td className="py-3 px-4 text-white font-medium">{alert.alert || 'Unknown Alert'}</td>
                        <td className="py-3 px-4 text-gray-300">
                          <div className="max-w-xs truncate" title={alert.url}>
                            {alert.url || 'N/A'}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {(() => {
                            // Try to get risk information from various possible fields
                            const riskCode = alert.riskcode || alert.risk || alert.severity;
                            const riskDesc = alert.riskdesc || alert.risk || alert.severity || 'Unknown';
                            
                            // Determine severity level
                            let severityClass = 'bg-gray-500/20 text-gray-400 border-gray-500/30';
                            let severityText = riskDesc;
                            
                            if (riskCode === '3' || riskCode === 'High' || riskDesc?.toLowerCase().includes('high')) {
                              severityClass = 'bg-red-500/20 text-red-400 border-red-500/30';
                              severityText = 'Critical';
                            } else if (riskCode === '2' || riskCode === 'Medium' || riskDesc?.toLowerCase().includes('medium')) {
                              severityClass = 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
                              severityText = 'High';
                            } else if (riskCode === '1' || riskCode === 'Low' || riskDesc?.toLowerCase().includes('low')) {
                              severityClass = 'bg-blue-500/20 text-blue-400 border-blue-500/30';
                              severityText = 'Medium';
                            } else if (riskCode === '0' || riskCode === 'Info' || riskDesc?.toLowerCase().includes('info')) {
                              severityClass = 'bg-gray-500/20 text-gray-400 border-gray-500/30';
                              severityText = 'Low';
                            }
                            
                            return (
                              <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${severityClass}`}>
                                {severityText}
                              </span>
                            );
                          })()}
                        </td>
                        <td className="py-3 px-4 text-gray-300 text-xs max-w-md">
                          <div className="line-clamp-2" title={alert.description}>
                            {alert.description || 'No description available'}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* No filtered results message */}
              {filteredAlerts.length === 0 && report.details.length > 0 && (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-lg">No alerts match the selected severity filter.</p>
                  <p className="text-sm mt-2">Try selecting a different severity level or "All".</p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-lg text-white">No security issues found!</p>
              <p className="text-sm mt-2">This target appears to be secure, or the scan needs more time to complete.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WebAppRecon;
