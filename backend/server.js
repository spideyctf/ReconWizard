import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import { nanoid } from 'nanoid';
import multer from 'multer';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { PORT, ZAP_URL, ZAP_KEY, MOBSF_URL, MOBSF_API_KEY, OSINT_KEYS, OSINT_ENABLED } from './config.js';
import * as osintServices from './osint-services.js';

const app = express();

// Initialize Google Gemini AI
const genAI = process.env.GOOGLE_AI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY)
  : null;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept APK, IPA, and ZIP files
    const allowedTypes = ['.apk', '.ipa', '.zip'];
    const fileExt = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Only APK, IPA, and ZIP files are allowed'), false);
    }
  }
});

// ----------------------------------------------------------------------------------
// Helper: Use standard ZAP API with progress tracking and comprehensive alert collection
// ----------------------------------------------------------------------------------

// In-memory storage for scan progress and results
const scanResults = new Map();
const mobsfScanResults = new Map();

async function runZapScan(target, scanId) {
  try {
    console.log('Starting ZAP scan for:', target, 'with ID:', scanId);
    
    // Update status to starting
    scanResults.set(scanId, { 
      status: 'in-progress', 
      message: 'Starting ZAP scan...',
      spiderProgress: 0,
      activeScanProgress: 0
    });
    
    // Step 1: Access the target URL to add it to ZAP's site tree
    console.log('Step 1: Accessing target URL...');
    const accessResponse = await fetch(`${ZAP_URL}/JSON/core/action/accessUrl/?apikey=${ZAP_KEY}&url=${encodeURIComponent(target)}`);
    if (!accessResponse.ok) throw new Error('Failed to access target URL');
    console.log('Access URL response:', await accessResponse.json());

    // Update status
    scanResults.set(scanId, { 
      status: 'in-progress', 
      message: 'Target URL accessed, starting spider scan...',
      spiderProgress: 0,
      activeScanProgress: 0
    });

    // Step 2: Start the spider scan
    console.log('Step 2: Starting spider scan...');
    const spiderResponse = await fetch(`${ZAP_URL}/JSON/spider/action/scan/?apikey=${ZAP_KEY}&url=${encodeURIComponent(target)}`);
    if (!spiderResponse.ok) throw new Error('Failed to start spider scan');
    const spiderData = await spiderResponse.json();
    console.log('Spider scan response:', spiderData);
    
    const spiderScanId = spiderData.scan;

    // Step 3: Start the active scan
    console.log('Step 3: Starting active scan...');
    const activeScanResponse = await fetch(`${ZAP_URL}/JSON/ascan/action/scan/?apikey=${ZAP_KEY}&url=${encodeURIComponent(target)}`);
    if (!activeScanResponse.ok) throw new Error('Failed to start active scan');
    const activeScanData = await activeScanResponse.json();
    console.log('Active scan response:', activeScanData);

    const activeScanId = activeScanData.scan;

    // Update status
    scanResults.set(scanId, { 
      status: 'in-progress', 
      message: 'Both scans started, monitoring progress...',
      spiderProgress: 0,
      activeScanProgress: 0
    });

    // Monitor spider scan progress
    while (true) {
      const spiderStatus = await fetch(`${ZAP_URL}/JSON/spider/view/status/?apikey=${ZAP_KEY}&scanId=${spiderScanId}`);
      const spiderStatusData = await spiderStatus.json();
      console.log('Spider status:', spiderStatusData);
      
      const spiderProgress = parseInt(spiderStatusData.status) || 0;
      
      // Update progress
      const currentStatus = scanResults.get(scanId);
      scanResults.set(scanId, { 
        ...currentStatus,
        spiderProgress: spiderProgress,
        message: `Spider scan: ${spiderProgress}%, Active scan: ${currentStatus.activeScanProgress}%`
      });
      
      if (spiderProgress === 100) break;
      await new Promise(resolve => setTimeout(resolve, 2000)); // Check every 2 seconds
    }

    // Monitor active scan progress
    while (true) {
      const activeStatus = await fetch(`${ZAP_URL}/JSON/ascan/view/status/?apikey=${ZAP_KEY}&scanId=${activeScanId}`);
      const activeStatusData = await activeStatus.json();
      console.log('Active scan status:', activeStatusData);
      
      const activeProgress = parseInt(activeStatusData.status) || 0;
      
      // Update progress
      const currentStatus = scanResults.get(scanId);
      scanResults.set(scanId, { 
        ...currentStatus,
        activeScanProgress: activeProgress,
        message: `Spider scan: 100%, Active scan: ${activeProgress}%`
      });
      
      if (activeProgress === 100) break;
      await new Promise(resolve => setTimeout(resolve, 2000)); // Check every 2 seconds
    }

    // Get alerts from ZAP - collect ALL alerts more comprehensively
    console.log('Getting alerts...');
    
    // Method 1: Get alerts without baseurl filter (all alerts)
    let alertsResponse = await fetch(`${ZAP_URL}/JSON/core/view/alerts/?apikey=${ZAP_KEY}`);
    if (!alertsResponse.ok) {
      console.log('Method 1 failed, trying alternative...');
      // Method 2: Try with empty baseurl
      alertsResponse = await fetch(`${ZAP_URL}/JSON/core/view/alerts/?apikey=${ZAP_KEY}&baseurl=`);
    }
    
    if (!alertsResponse.ok) {
      console.log('Method 2 failed, trying with target URL...');
      // Method 3: Try with the specific target URL
      alertsResponse = await fetch(`${ZAP_URL}/JSON/core/view/alerts/?apikey=${ZAP_KEY}&baseurl=${encodeURIComponent(target)}`);
    }
    
    if (!alertsResponse.ok) {
      throw new Error(`Failed to get alerts: ${alertsResponse.status} ${alertsResponse.statusText}`);
    }
    
    const alertsData = await alertsResponse.json();
    console.log('Alerts response:', alertsData);
    console.log('Total alerts found:', alertsData.alerts ? alertsData.alerts.length : 0);
    
    // Log some sample alerts for debugging
    if (alertsData.alerts && alertsData.alerts.length > 0) {
      console.log('Sample alerts:');
      alertsData.alerts.slice(0, 3).forEach((alert, index) => {
        console.log(`Alert ${index + 1}:`, {
          name: alert.alert,
          risk: alert.riskdesc,
          riskcode: alert.riskcode,
          risk: alert.risk,
          severity: alert.severity,
          url: alert.url,
          allFields: Object.keys(alert)
        });
      });
    } else {
      console.log('No alerts found - this might indicate an issue');
    }

    // Format the response to match the expected structure
    const formattedReport = {
      site: [{
        alerts: alertsData.alerts || []
      }]
    };

    // Update with final results
    scanResults.set(scanId, { 
      status: 'succeeded', 
      message: 'ZAP scan completed successfully!',
      spiderProgress: 100,
      activeScanProgress: 100,
      report: formattedReport
    });

    console.log('ZAP scan completed for:', target);
    
  } catch (error) {
    console.error('Error in ZAP scan:', error);
    scanResults.set(scanId, { 
      status: 'failed', 
      message: error.message || 'ZAP scan failed',
      spiderProgress: 0,
      activeScanProgress: 0
    });
  }
}

// ----------------------------------------------------------------------------------
// Helper: MobSF API integration for mobile app scanning
// ----------------------------------------------------------------------------------
async function runMobsfScan(fileBuffer, fileName, scanId) {
  try {
    console.log('Starting MobSF scan for:', fileName, 'with ID:', scanId);
    
    // Update status to starting
    mobsfScanResults.set(scanId, { 
      status: 'in-progress', 
      message: 'Uploading file to MobSF...',
      progress: 0
    });
    
    // Step 1: Upload file to MobSF
    console.log('Step 1: Uploading file to MobSF...');
    const formData = new FormData();
    formData.append('file', new Blob([fileBuffer]), fileName);
    
    const uploadResponse = await fetch(`${MOBSF_URL}/api/v1/upload`, {
      method: 'POST',
      headers: {
        // MobSF uses X-Mobsf-Api-Key; Authorization is not required
        'X-Mobsf-Api-Key': MOBSF_API_KEY
      },
      body: formData
    });
    
    if (!uploadResponse.ok) {
      throw new Error(`Failed to upload file: ${uploadResponse.status} ${uploadResponse.statusText}`);
    }
    
    const uploadData = await uploadResponse.json();
    console.log('Upload response:', uploadData);
    
    const hash = uploadData.hash;
    
    // Update status
    mobsfScanResults.set(scanId, { 
      status: 'in-progress', 
      message: 'File uploaded, starting static analysis...',
      progress: 20,
      hash: hash
    });
    
    // Step 2: Start static analysis (synchronous, form-encoded hash)
    console.log('Step 2: Starting static analysis...');
    const params = new URLSearchParams();
    params.append('hash', hash);
    const staticResponse = await fetch(`${MOBSF_URL}/api/v1/scan`, {
      method: 'POST',
      headers: {
        'X-Mobsf-Api-Key': MOBSF_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params.toString()
    });
    
    if (!staticResponse.ok) {
      throw new Error(`Failed to start static analysis: ${staticResponse.status} ${staticResponse.statusText}`);
    }
    
    const staticData = await staticResponse.json();
    console.log('Static analysis response:', staticData);
    
    // Update status to near-complete since scan is synchronous
    mobsfScanResults.set(scanId, { 
      status: 'in-progress', 
      message: 'Static analysis complete. Fetching report...',
      progress: 90,
      hash: hash
    });
    
    // Step 3: Get scan results
    console.log('Step 3: Getting scan results...');
    const reportParams = new URLSearchParams();
    reportParams.append('hash', hash);
    
    const reportResponse = await fetch(`${MOBSF_URL}/api/v1/report_json`, {
      method: 'POST',
      headers: {
        'X-Mobsf-Api-Key': MOBSF_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: reportParams.toString()
    });
    
    if (!reportResponse.ok) {
      throw new Error(`Failed to get scan report: ${reportResponse.status} ${reportResponse.statusText}`);
    }
    
    const reportData = await reportResponse.json();
    console.log('Report data received, total findings:', reportData.findings ? Object.keys(reportData.findings).length : 0);
    
    // Update with final results
    mobsfScanResults.set(scanId, { 
      status: 'succeeded', 
      message: 'MobSF scan completed successfully!',
      progress: 100,
      hash: hash,
      report: reportData
    });
    
    console.log('MobSF scan completed for:', fileName);
    
  } catch (error) {
    console.error('Error in MobSF scan:', error);
    mobsfScanResults.set(scanId, { 
      status: 'failed', 
      message: error.message || 'MobSF scan failed',
      progress: 0
    });
  }
}

// ----------------------------------------------------------------------------------
// REST endpoints
// ----------------------------------------------------------------------------------

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'VAPT Backend Server is running',
    timestamp: new Date().toISOString(),
    services: {
      zap: ZAP_URL,
      mobsf: MOBSF_URL
    }
  });
});

// Test ZAP connectivity
app.get('/api/test-zap', async (req, res) => {
  try {
    console.log('Testing ZAP connectivity...');
    console.log('ZAP URL:', ZAP_URL);
    console.log('ZAP Key:', ZAP_KEY ? 'Set' : 'Not set');
    
    // Test basic ZAP API connectivity
    const response = await fetch(`${ZAP_URL}/JSON/core/view/version/`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    console.log('ZAP version response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      res.json({
        status: 'OK',
        message: 'ZAP server is reachable',
        url: ZAP_URL,
        version: data.version || 'Unknown',
        note: 'ZAP API is working correctly'
      });
    } else {
      const errorText = await response.text();
      res.status(500).json({
        status: 'ERROR',
        message: `ZAP server not reachable: ${response.status} ${response.statusText}`,
        url: ZAP_URL,
        error: errorText
      });
    }
  } catch (error) {
    console.error('ZAP connection test error:', error);
    res.status(500).json({
      status: 'ERROR',
      message: `ZAP connection error: ${error.message}`,
      url: ZAP_URL,
      note: 'Make sure ZAP is running on the specified URL'
    });
  }
});

// Test MobSF connectivity
app.get('/api/test-mobsf', async (req, res) => {
  try {
    console.log('Testing MobSF connectivity...');
    console.log('MobSF URL:', MOBSF_URL);
    console.log('MobSF API Key:', MOBSF_API_KEY ? 'Set' : 'Not set');
    
    // Try to access the MobSF web interface to test basic connectivity
    const response = await fetch(`${MOBSF_URL}/`, {
      method: 'GET',
      timeout: 5000
    });
    
    console.log('MobSF web interface response:', response.status);
    
    // Also test API health endpoint
    let apiHealth = null;
    try {
      const apiResponse = await fetch(`${MOBSF_URL}/api/v1/health`, {
        method: 'GET',
        headers: {
          'X-Mobsf-Api-Key': MOBSF_API_KEY
        },
        timeout: 5000
      });
      apiHealth = {
        status: apiResponse.status,
        ok: apiResponse.ok
      };
      console.log('MobSF API health response:', apiResponse.status);
    } catch (apiError) {
      console.log('MobSF API health check failed:', apiError.message);
      apiHealth = { error: apiError.message };
    }
    
    if (response.ok || response.status === 200) {
      res.json({ 
        status: 'OK', 
        message: 'MobSF server is reachable',
        url: MOBSF_URL,
        webInterface: response.status,
        apiHealth: apiHealth,
        note: 'API endpoints will be tested when a scan is initiated'
      });
    } else {
      res.status(500).json({ 
        status: 'ERROR', 
        message: `MobSF server not reachable: ${response.status} ${response.statusText}`,
        url: MOBSF_URL,
        apiHealth: apiHealth
      });
    }
  } catch (error) {
    console.error('MobSF connection test error:', error);
    res.status(500).json({ 
      status: 'ERROR', 
      message: `MobSF connection error: ${error.message}`,
      url: MOBSF_URL,
      note: 'Make sure MobSF is running on the specified URL'
    });
  }
});

// Download MobSF PDF report
app.get('/api/mobsf-download-pdf/:scanId', async (req, res) => {
  try {
    const { scanId } = req.params;
    const scanResult = mobsfScanResults.get(scanId);
    
    if (!scanResult) {
      return res.status(404).json({ error: 'Scan not found' });
    }
    
    if (scanResult.status !== 'succeeded' || !scanResult.hash) {
      return res.status(400).json({ error: 'Scan not completed or no hash available' });
    }
    
    console.log('Downloading PDF report for hash:', scanResult.hash);
    
    // Request PDF from MobSF - try different approaches
    let pdfResponse;
    
    // Method 1: Try with form data (most common MobSF API format)
    const pdfParams = new URLSearchParams();
    pdfParams.append('hash', scanResult.hash);
    
    console.log('Attempting PDF download with hash:', scanResult.hash);
    console.log('MobSF URL:', MOBSF_URL);
    
    pdfResponse = await fetch(`${MOBSF_URL}/api/v1/download_pdf`, {
      method: 'POST',
      headers: {
        'X-Mobsf-Api-Key': MOBSF_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: pdfParams.toString()
    });
    
    console.log('PDF response status:', pdfResponse.status);
    console.log('PDF response headers:', Object.fromEntries(pdfResponse.headers.entries()));
    
    // If that fails, try Method 2: JSON format
    if (!pdfResponse.ok) {
      console.log('Form data failed, trying JSON format...');
      pdfResponse = await fetch(`${MOBSF_URL}/api/v1/download_pdf`, {
        method: 'POST',
        headers: {
          'X-Mobsf-Api-Key': MOBSF_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ hash: scanResult.hash })
      });
      console.log('JSON response status:', pdfResponse.status);
    }
    
    // If that fails, try Method 3: GET with query params
    if (!pdfResponse.ok) {
      console.log('JSON format failed, trying GET with query params...');
      pdfResponse = await fetch(`${MOBSF_URL}/api/v1/download_pdf?hash=${scanResult.hash}`, {
        method: 'GET',
        headers: {
          'X-Mobsf-Api-Key': MOBSF_API_KEY
        }
      });
      console.log('GET response status:', pdfResponse.status);
    }
    
    // If that fails, try Method 4: Try different endpoint format
    if (!pdfResponse.ok) {
      console.log('Standard API failed, trying alternative endpoint...');
      pdfResponse = await fetch(`${MOBSF_URL}/api/v1/report_pdf`, {
        method: 'POST',
        headers: {
          'X-Mobsf-Api-Key': MOBSF_API_KEY,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: pdfParams.toString()
      });
      console.log('Alternative endpoint response status:', pdfResponse.status);
    }
    
    // If that fails, try Method 5: Try without API key in header (some versions)
    if (!pdfResponse.ok) {
      console.log('All methods failed, trying without API key in header...');
      pdfResponse = await fetch(`${MOBSF_URL}/api/v1/download_pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: pdfParams.toString()
      });
      console.log('No API key response status:', pdfResponse.status);
    }
    
    if (!pdfResponse.ok) {
      const errorText = await pdfResponse.text();
      console.error('MobSF PDF download error:', {
        status: pdfResponse.status,
        statusText: pdfResponse.statusText,
        response: errorText,
        mobsfUrl: MOBSF_URL,
        hash: scanResult.hash
      });
      
      // Check if MobSF is running
      try {
        const healthCheck = await fetch(`${MOBSF_URL}/api/v1/health`);
        console.log('MobSF health check status:', healthCheck.status);
      } catch (healthError) {
        console.error('MobSF health check failed:', healthError.message);
      }
      
      throw new Error(`Failed to download PDF: ${pdfResponse.status} ${pdfResponse.statusText} - ${errorText}`);
    }
    
    // Get the PDF buffer
    const pdfBuffer = await pdfResponse.arrayBuffer();
    
    // Set appropriate headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="mobsf-report-${scanId}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.byteLength);
    
    // Send the PDF
    res.send(Buffer.from(pdfBuffer));
    
    console.log('PDF report downloaded successfully for scan:', scanId);
    
  } catch (error) {
    console.error('Error downloading PDF report:', error);
    res.status(500).json({ 
      error: 'Failed to download PDF report',
      message: error.message 
    });
  }
});

// Test MobSF PDF download with a specific hash
app.get('/api/test-mobsf-pdf/:hash', async (req, res) => {
  try {
    const { hash } = req.params;
    console.log('Testing MobSF PDF download with hash:', hash);
    
    // Try the same methods as the download endpoint
    const pdfParams = new URLSearchParams();
    pdfParams.append('hash', hash);
    
    let pdfResponse = await fetch(`${MOBSF_URL}/api/v1/download_pdf`, {
      method: 'POST',
      headers: {
        'X-Mobsf-Api-Key': MOBSF_API_KEY,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: pdfParams.toString()
    });
    
    console.log('PDF response status:', pdfResponse.status);
    console.log('PDF response headers:', Object.fromEntries(pdfResponse.headers.entries()));
    
    if (!pdfResponse.ok) {
      const errorText = await pdfResponse.text();
      console.log('Error response:', errorText);
      return res.json({
        success: false,
        status: pdfResponse.status,
        error: errorText,
        method: 'form-data'
      });
    }
    
    res.json({
      success: true,
      status: pdfResponse.status,
      contentType: pdfResponse.headers.get('content-type'),
      method: 'form-data'
    });
    
  } catch (error) {
    console.error('Test PDF download error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ----------------------------------------------------------------------------------
// ZAP PDF Report Generation and Download
// ----------------------------------------------------------------------------------

// Generate ZAP PDF report
app.post('/api/zap/generate-report', async (req, res) => {
  try {
    const { targetUrl } = req.body;
    
    if (!targetUrl) {
      return res.status(400).json({ error: 'targetUrl is required' });
    }
    
    console.log('Generating ZAP PDF report for:', targetUrl);
    
    // Generate dynamic filename
    const timestamp = Date.now();
    const reportFileName = `vapt-report-${timestamp}.pdf`;
    
    // Make request to ZAP API to generate PDF report
    // Try different ZAP API endpoints for report generation
    const zapReportUrl = `${ZAP_URL}/JSON/reports/action/generate/`;
    const reportParams = new URLSearchParams({
      apikey: ZAP_KEY,
      title: 'MIT VAPT Report',
      template: 'traditional-pdf',
      sites: targetUrl,
      reportFileName: reportFileName
    });
    
    console.log('Requesting ZAP report generation...');
    console.log('ZAP URL:', zapReportUrl);
    console.log('Parameters:', Object.fromEntries(reportParams.entries()));
    
    let reportResponse = await fetch(`${zapReportUrl}?${reportParams.toString()}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    // If the first endpoint fails, try alternative endpoints
    if (!reportResponse.ok) {
      console.log('First endpoint failed, trying alternative...');
      
      // Try with different parameter format
      const altParams = new URLSearchParams({
        apikey: ZAP_KEY,
        title: 'MIT VAPT Report',
        template: 'traditional-pdf',
        sites: targetUrl,
        reportFileName: reportFileName
      });
      
      reportResponse = await fetch(`${ZAP_URL}/JSON/reports/action/generate/?${altParams.toString()}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });
    }
    
    // If still failing, try the core API
    if (!reportResponse.ok) {
      console.log('Alternative endpoint failed, trying core API...');
      
      const coreParams = new URLSearchParams({
        apikey: ZAP_KEY,
        title: 'MIT VAPT Report',
        template: 'traditional-pdf',
        sites: targetUrl,
        reportFileName: reportFileName
      });
      
      reportResponse = await fetch(`${ZAP_URL}/JSON/core/action/generateReport/?${coreParams.toString()}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      });
    }
    
    if (!reportResponse.ok) {
      const errorText = await reportResponse.text();
      console.error('ZAP report generation failed:', {
        status: reportResponse.status,
        statusText: reportResponse.statusText,
        error: errorText
      });
      throw new Error(`ZAP report generation failed: ${reportResponse.status} ${reportResponse.statusText} - ${errorText}`);
    }
    
    const reportData = await reportResponse.json();
    console.log('ZAP report generation response:', reportData);
    
    if (reportData.Result && reportData.Result !== 'OK') {
      throw new Error(`ZAP report generation failed: ${reportData.Result}`);
    }
    
    // Extract the report file path from ZAP response
    const reportPath = reportData.reportFile || reportData.Result;
    
    if (!reportPath) {
      throw new Error('No report file path returned from ZAP');
    }
    
    console.log('ZAP PDF report generated successfully:', reportPath);
    
    res.json({
      success: true,
      reportPath: reportPath,
      message: 'ZAP PDF report generated successfully'
    });
    
  } catch (error) {
    console.error('Error generating ZAP PDF report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate ZAP PDF report',
      message: error.message
    });
  }
});

// Download ZAP PDF report
app.get('/api/zap/download-pdf-report', async (req, res) => {
  try {
    const { reportPath } = req.query;
    
    if (!reportPath) {
      return res.status(400).json({ error: 'reportPath query parameter is required' });
    }
    
    console.log('Downloading ZAP PDF report from path:', reportPath);
    
    // Make request to ZAP to get the PDF file
    const downloadUrl = `${ZAP_URL}/OTHER/core/other/htmlreport/`;
    const downloadParams = new URLSearchParams({
      apikey: ZAP_KEY
    });
    
    // For PDF reports, we need to access the file directly
    // ZAP stores reports in its reports directory
    const pdfUrl = `${ZAP_URL}/OTHER/reports/${reportPath}`;
    
    console.log('Requesting PDF from ZAP:', pdfUrl);
    
    const pdfResponse = await fetch(pdfUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/pdf'
      }
    });
    
    if (!pdfResponse.ok) {
      const errorText = await pdfResponse.text();
      console.error('ZAP PDF download failed:', {
        status: pdfResponse.status,
        statusText: pdfResponse.statusText,
        error: errorText,
        pdfUrl: pdfUrl
      });
      throw new Error(`Failed to download PDF from ZAP: ${pdfResponse.status} ${pdfResponse.statusText} - ${errorText}`);
    }
    
    // Get the PDF buffer
    const pdfBuffer = await pdfResponse.arrayBuffer();
    
    // Set appropriate headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="MIT VAPT Report.pdf"');
    res.setHeader('Content-Length', pdfBuffer.byteLength);
    
    // Send the PDF
    res.send(Buffer.from(pdfBuffer));
    
    console.log('ZAP PDF report downloaded successfully');
    
  } catch (error) {
    console.error('Error downloading ZAP PDF report:', error);
    res.status(500).json({
      error: 'Failed to download ZAP PDF report',
      message: error.message
    });
  }
});

// Start ZAP scan - returns scanId immediately for frontend polling
app.post('/api/start-scan', async (req, res) => {
  const { targetUrl } = req.body;
  if (!targetUrl) return res.status(400).json({ message: 'targetUrl required' });

  try {
    // Generate a unique scan ID
    const scanId = nanoid(8);
    
    // Initialize scan status
    scanResults.set(scanId, { 
      status: 'starting', 
      message: 'Initializing ZAP scan...',
      spiderProgress: 0,
      activeScanProgress: 0
    });
    
    // Start the ZAP scan in the background
    runZapScan(targetUrl, scanId);
    
    // Return the scan ID immediately
    res.json({ 
      scanId: scanId,
      message: 'ZAP scan started successfully'
    });
    
  } catch (error) {
    console.error('Error starting ZAP scan:', error);
    res.status(500).json({ 
      status: 'failed', 
      message: error.message || 'Failed to start ZAP scan'
    });
  }
});

// Check scan status and progress - frontend polls this endpoint
app.get('/api/scan-status/:scanId', async (req, res) => {
  const { scanId } = req.params;
  
  const result = scanResults.get(scanId);
  if (!result) {
    return res.status(404).json({ error: 'Scan not found' });
  }

  res.json(result);
});

// Start MobSF scan - for mobile app analysis
app.post('/api/start-mobsf-scan', upload.single('app'), async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: 'Mobile app file required' });
    }

    const file = req.file;
    const fileName = file.originalname;
    const fileBuffer = file.buffer;

    // Generate a unique scan ID
    const scanId = nanoid(8);
    
    // Initialize scan status
    mobsfScanResults.set(scanId, { 
      status: 'starting', 
      message: 'Initializing MobSF scan...',
      progress: 0
    });
    
    // Start the MobSF scan in the background
    runMobsfScan(fileBuffer, fileName, scanId);
    
    // Return the scan ID immediately
    res.json({ 
      scanId: scanId,
      message: 'MobSF scan started successfully'
    });
    
  } catch (error) {
    console.error('Error starting MobSF scan:', error);
    res.status(500).json({ 
      status: 'failed', 
      message: error.message || 'Failed to start MobSF scan'
    });
  }
});

// Check MobSF scan status and progress
app.get('/api/mobsf-scan-status/:scanId', async (req, res) => {
  const { scanId } = req.params;
  
  const result = mobsfScanResults.get(scanId);
  if (!result) {
    return res.status(404).json({ error: 'MobSF scan not found' });
  }

  res.json(result);
});

// ============================================
// OSINT API Endpoints
// ============================================

/**
 * Get OSINT configuration status
 */
app.get('/api/osint/status', (req, res) => {
  res.json({
    enabled: OSINT_ENABLED,
    sources: {
      crtsh: { enabled: true, requiresKey: false, description: 'Certificate Transparency subdomain discovery' },
      shodan: { enabled: OSINT_ENABLED.shodan, requiresKey: true, description: 'Internet-wide device scanning' },
      virustotal: { enabled: OSINT_ENABLED.virustotal, requiresKey: true, description: 'Domain reputation analysis' },
      haveibeenpwned: { enabled: OSINT_ENABLED.haveibeenpwned, requiresKey: true, description: 'Email breach monitoring' }
    }
  });
});

/**
 * Query crt.sh for subdomains
 */
app.get('/api/osint/crtsh/:domain', async (req, res) => {
  try {
    const { domain } = req.params;
    const result = await osintServices.querySubdomainsFromCrtSh(domain);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Query Shodan for IP information
 */
app.get('/api/osint/shodan/:ip', async (req, res) => {
  try {
    const { ip } = req.params;
    if (!OSINT_KEYS.shodan) {
      return res.status(400).json({ 
        success: false, 
        error: 'Shodan API key not configured' 
      });
    }
    const result = await osintServices.queryShodan(ip, OSINT_KEYS.shodan);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Query VirusTotal for domain reputation
 */
app.get('/api/osint/virustotal/:domain', async (req, res) => {
  try {
    const { domain } = req.params;
    if (!OSINT_KEYS.virustotal) {
      return res.status(400).json({ 
        success: false, 
        error: 'VirusTotal API key not configured' 
      });
    }
    const result = await osintServices.queryVirusTotal(domain, OSINT_KEYS.virustotal);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Query HaveIBeenPwned for email breaches
 */
app.post('/api/osint/hibp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email address required' 
      });
    }
    const result = await osintServices.queryHaveIBeenPwned(email, OSINT_KEYS.haveibeenpwned);
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Perform comprehensive OSINT scan
 */
app.post('/api/osint/scan', async (req, res) => {
  try {
    const { target } = req.body;
    if (!target || !target.domain) {
      return res.status(400).json({ 
        success: false, 
        error: 'Target domain required' 
      });
    }
    
    const result = await osintServices.performOSINTScan(target, OSINT_KEYS);
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * ReconWizard AI Chatbot endpoint
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Message is required' 
      });
    }

    // Use AI if available, otherwise fallback to rule-based
    const response = await generateReconWizardResponse(message);
    
    res.json({
      status: 'success',
      data: {
        response: response,
        model: genAI ? 'Gemini-Pro' : 'ReconWizard-Assistant-v1',
        query: message
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    res.status(500).json({ 
      status: 'error', 
      message: error.message || 'Internal server error' 
    });
  }
});

/**
 * AI-powered response generator for ReconWizard chatbot
 * Uses Google Gemini AI with fallback to rule-based responses
 */
async function generateReconWizardResponse(message) {
  // Try AI first if available
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const systemPrompt = `You are ReconWizard AI Assistant, an expert cybersecurity assistant specializing in:

1. OSINT (Open Source Intelligence) Reconnaissance:
   - Certificate Transparency (crt.sh) for subdomain discovery
   - Shodan for Internet-connected device scanning
   - VirusTotal for domain/file reputation analysis
   - HaveIBeenPwned for data breach detection

2. Vulnerability Scanning:
   - OWASP ZAP for web application security testing
   - Mobile app security analysis (APK/IPA files)
   - Active and passive security scanning
   - Vulnerability report generation

3. Security Best Practices:
   - Penetration testing methodologies
   - Security configuration guidance
   - Threat intelligence
   - Security tool usage

Your role:
- Provide clear, actionable security advice
- Explain OSINT concepts and tools
- Guide users through ReconWizard features
- Share security best practices
- Use emojis appropriately to make responses engaging
- Keep responses concise but informative (2-4 paragraphs max)
- Be helpful and encouraging

User question: ${message}

Provide a helpful response as ReconWizard AI Assistant:`;

      const result = await model.generateContent(systemPrompt);
      const response = await result.response;
      const text = response.text();
      
      if (text && text.trim()) {
        return text.trim();
      }
    } catch (error) {
      console.error('Gemini AI error:', error);
      // Fall through to rule-based response
    }
  }

  // Fallback to rule-based responses
  return generateRuleBasedResponse(message.toLowerCase());
}

/**
 * Rule-based fallback response generator
 */
function generateRuleBasedResponse(message) {
  // OSINT related queries
  if (message.includes('osint') || message.includes('reconnaissance')) {
    return '🔍 OSINT (Open Source Intelligence) involves gathering information from publicly available sources. ReconWizard supports:\n\n• Certificate Transparency (crt.sh) - Find subdomains\n• Shodan - Discover exposed services and vulnerabilities\n• VirusTotal - Check domain reputation\n• HaveIBeenPwned - Check for data breaches\n\nWhich OSINT source would you like to know more about?';
  }
  
  if (message.includes('subdomain') || message.includes('crt.sh')) {
    return '🌐 Subdomain Discovery finds all subdomains of a target domain using Certificate Transparency logs. This helps you:\n\n• Discover hidden assets\n• Map attack surface\n• Find forgotten services\n• Identify wildcard certificates\n\nTry it in the OSINT tab with any domain!';
  }
  
  if (message.includes('shodan')) {
    return '🛰️ Shodan is the search engine for Internet-connected devices. It can reveal:\n\n• Open ports and services\n• Known vulnerabilities (CVEs)\n• Technology stack\n• Geographic location\n• SSL certificates\n\nUse it to scan IP addresses in the OSINT tab!';
  }
  
  if (message.includes('virustotal') || message.includes('reputation')) {
    return '🛡️ VirusTotal analyzes domains and files using 90+ security vendors. It shows:\n\n• Malicious/suspicious detections\n• WHOIS information\n• DNS records\n• SSL certificate details\n• Related domains\n\nGreat for checking domain reputation!';
  }
  
  if (message.includes('breach') || message.includes('haveibeenpwned') || message.includes('hibp')) {
    return '🔐 HaveIBeenPwned checks if email addresses appear in data breaches. It reveals:\n\n• Which breaches affected the email\n• Breach dates and details\n• Compromised data types\n• Number of affected accounts\n\nAlways check your own email for safety!';
  }
  
  // ZAP/Scanning related queries
  if (message.includes('zap') || message.includes('scan') || message.includes('vulnerability')) {
    return '⚡ OWASP ZAP is our integrated security scanner. It performs:\n\n• Spider crawling - Maps your application\n• Active scanning - Tests for vulnerabilities\n• Passive analysis - Detects issues safely\n• Alert reporting - Categorizes findings by risk\n\nStart a scan in the Web App or Mobile App tabs!';
  }
  
  if (message.includes('mobile') || message.includes('apk') || message.includes('ipa')) {
    return '📱 Mobile App scanning analyzes APK/IPA files for:\n\n• Security vulnerabilities\n• Hardcoded secrets\n• Insecure permissions\n• Code quality issues\n• Privacy concerns\n\nUpload your app in the Mobile App VAPT tab!';
  }
  
  // Security best practices
  if (message.includes('best practice') || message.includes('secure') || message.includes('protect')) {
    return '✅ Security Best Practices:\n\n1. Regular vulnerability scanning\n2. Keep dependencies updated\n3. Use strong authentication\n4. Encrypt sensitive data\n5. Implement least privilege\n6. Monitor logs and alerts\n7. Conduct security training\n8. Have an incident response plan\n\nWhat specific area interests you?';
  }
  
  if (message.includes('report') || message.includes('export')) {
    return '📊 ReconWizard Reports:\n\n• JSON export for all OSINT results\n• HTML reports from ZAP scans\n• Detailed vulnerability breakdowns\n• Risk-level categorization\n• Remediation recommendations\n\nLook for export/download buttons after scans complete!';
  }
  
  // Getting started
  if (message.includes('start') || message.includes('begin') || message.includes('how to use')) {
    return '🚀 Getting Started with ReconWizard:\n\n1. Choose your scan type (Web App, Mobile App, or OSINT)\n2. Enter your target (URL, IP, domain, or email)\n3. Select specific tools if needed\n4. Click "Start Scan" and wait for results\n5. Review findings and export reports\n\nNew users should start with OSINT > Subdomain Discovery (no API keys needed)!';
  }
  
  if (message.includes('api key') || message.includes('configuration') || message.includes('setup')) {
    return '🔑 API Key Configuration:\n\n• Shodan - Get free key at shodan.io\n• VirusTotal - Free tier at virustotal.com\n• HaveIBeenPwned - Optional, for higher rate limits\n• ZAP - Configure in ZAP Tools > Options > API\n\nAdd keys in backend/.env file. Some features work without keys!';
  }
  
  // Help/General
  if (message.includes('help') || message.includes('what can you do')) {
    return '💡 I can help you with:\n\n• OSINT reconnaissance guidance\n• Vulnerability scanning tips\n• Security best practices\n• Tool explanations (Shodan, VirusTotal, ZAP)\n• Report interpretation\n• Getting started tutorials\n\nJust ask me anything about security testing or reconnaissance!';
  }
  
  if (message.includes('thank') || message.includes('thanks')) {
    return '😊 You\'re welcome! Feel free to ask if you have more questions about ReconWizard, OSINT, or security testing!';
  }
  
  if (message.includes('hello') || message.includes('hi ') || message === 'hi' || message === 'hey') {
    return '👋 Hello! I\'m the ReconWizard AI Assistant. I can help you with:\n\n• OSINT reconnaissance\n• Vulnerability scanning\n• Security best practices\n• Tool usage and tips\n\nWhat would you like to know?';
  }
  
  // Default response
  return '🤔 I\'m not sure about that specific question, but I can help you with:\n\n• OSINT tools (Shodan, VirusTotal, crt.sh, HaveIBeenPwned)\n• Vulnerability scanning with ZAP\n• Security best practices\n• Getting started with ReconWizard\n\nTry asking about a specific topic!';
}

// Start server
app.listen(PORT, () => {
  console.log(`ReconWizard Backend Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`ZAP API: ${ZAP_URL}`);
  console.log(`MobSF API: ${MOBSF_URL}`);
  console.log(`\nOSINT Sources:`);
  console.log(`  - crt.sh: ${OSINT_ENABLED.crtsh ? 'ENABLED' : 'DISABLED'}`);
  console.log(`  - Shodan: ${OSINT_ENABLED.shodan ? 'ENABLED' : 'DISABLED (API key not configured)'}`);
  console.log(`  - VirusTotal: ${OSINT_ENABLED.virustotal ? 'ENABLED' : 'DISABLED (API key not configured)'}`);
  console.log(`  - HaveIBeenPwned: ${OSINT_ENABLED.haveibeenpwned ? 'ENABLED' : 'DISABLED (API key not configured)'}`);
});
