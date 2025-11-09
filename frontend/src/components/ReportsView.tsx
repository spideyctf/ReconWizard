import React, { useState, useEffect } from 'react';
import { Report } from '../types';
import { DownloadIcon, PlusIcon } from './Icons';

const ReportsView: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);

  const handleDownload = (reportId: string) => {
    // In a real application, this would trigger a download
    console.log(`Downloading report ${reportId}`);
    alert(`Downloading report ${reportId}`);
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const [currentScanId, setCurrentScanId] = useState<string | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  const handleGenerateReport = async () => {
    try {
      setIsGenerating(true);
      
      // Start a new scan with a hardcoded URL
      const response = await fetch('http://localhost:3001/api/start-scan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          targetUrl: 'http://example.com'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to start scan');
      }

      const data = await response.json();
      const scanId = data.scanId;
      setCurrentScanId(scanId);

      // Start polling for scan status
      const interval = setInterval(async () => {
        try {
          const statusResponse = await fetch(`http://localhost:3001/api/scan-status/${scanId}`);
          if (!statusResponse.ok) {
            throw new Error('Failed to check scan status');
          }

          const statusData = await statusResponse.json();
          
          if (statusData.status === 'succeeded') {
            // Scan completed, add to reports
            const newReport: Report = {
              id: scanId,
              title: `Security Scan - ${new Date().toLocaleDateString()}`,
              type: 'Web App',
              dateGenerated: new Date().toISOString().split('T')[0],
              vulnerabilities: statusData.report?.vulnerabilities?.length || 0,
              status: 'Completed'
            };
            
            setReports(prev => [newReport, ...prev]);
            clearInterval(interval);
            setPollingInterval(null);
            setCurrentScanId(null);
            setIsGenerating(false);
          } else if (statusData.status === 'failed') {
            // Scan failed
            clearInterval(interval);
            setPollingInterval(null);
            setCurrentScanId(null);
            setIsGenerating(false);
            alert('Scan failed. Please try again.');
          }
          // If still running, continue polling
        } catch (error) {
          console.error('Error checking scan status:', error);
          clearInterval(interval);
          setPollingInterval(null);
          setCurrentScanId(null);
          setIsGenerating(false);
          alert('Error checking scan status. Please try again.');
        }
      }, 5000); // Poll every 5 seconds

      setPollingInterval(interval);
    } catch (error) {
      console.error('Error starting scan:', error);
      setIsGenerating(false);
      alert('Failed to start scan. Please try again.');
    }
  };

  // Cleanup polling interval on component unmount
  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'status-completed';
      case 'Pending':
        return 'status-pending';
      case 'Failed':
        return 'status-failed';
      default:
        return '';
    }
  };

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
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-white">Reports</h2>
          <button
            onClick={handleGenerateReport}
            disabled={isGenerating}
            className={`px-6 py-3 rounded-lg bg-primary text-black font-bold text-sm hover:bg-primary/90 transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:scale-105 border border-primary/50 flex items-center space-x-2 ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <PlusIcon />
          <span>{isGenerating ? 'Generating...' : 'Generate New Report'}</span>
        </button>
      </div>

      <div className="rounded-xl border border-primary/30 bg-gray-900/50 p-6 shadow-lg shadow-primary/10 backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="text-left py-3 px-4 text-gray-300 font-medium border-b border-primary/20">Report Title</th>
                <th className="text-left py-3 px-4 text-gray-300 font-medium border-b border-primary/20">Type</th>
                <th className="text-left py-3 px-4 text-gray-300 font-medium border-b border-primary/20">Date Generated</th>
                <th className="text-left py-3 px-4 text-gray-300 font-medium border-b border-primary/20">Vulnerabilities</th>
                <th className="text-left py-3 px-4 text-gray-300 font-medium border-b border-primary/20">Status</th>
                <th className="text-left py-3 px-4 text-gray-300 font-medium border-b border-primary/20">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.length > 0 ? (
                reports.map((report) => (
                  <tr key={report.id} className="hover:bg-primary/5 transition-all duration-200 border-b border-gray-800">
                    <td className="py-3 px-4 font-medium text-white">
                      {report.title}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                        report.type === 'Web App' 
                          ? 'bg-primary/10 text-primary border-primary/30' 
                          : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                      }`}>
                        {report.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-300">
                      {report.dateGenerated}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono text-lg font-semibold text-primary">
                        {report.vulnerabilities}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                        report.status === 'Completed' ? 'bg-green-500/10 text-green-400 border-green-500/30' :
                        report.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' :
                        'bg-red-500/10 text-red-400 border-red-500/30'
                      }`}>
                        {report.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleDownload(report.id)}
                        className="flex items-center space-x-1 text-primary hover:text-primary/80 transition-all duration-200 hover:scale-105"
                      >
                        <DownloadIcon />
                        <span>Download</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-gray-400">
                    No reports available. Generate your first report to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  );
};

export default ReportsView;
