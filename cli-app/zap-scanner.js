/**
 * ZAP Scanner Module for ReconWizard CLI
 * Integrates with OWASP ZAP for security scanning
 */

import http from 'http';

/**
 * ZAP Scanner Class
 */
export class ZAPScanner {
  constructor(apiKey, host = 'localhost', port = 8080) {
    this.apiKey = apiKey;
    this.host = host;
    this.port = port;
    this.baseUrl = `http://${host}:${port}`;
  }

  /**
   * Make API request to ZAP
   */
  async makeRequest(endpoint, params = {}) {
    return new Promise((resolve, reject) => {
      const queryParams = new URLSearchParams({
        apikey: this.apiKey,
        ...params
      });

      const options = {
        hostname: this.host,
        port: this.port,
        path: `${endpoint}?${queryParams}`,
        method: 'GET'
      };

      http.get(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const result = JSON.parse(data);
            resolve(result);
          } catch (error) {
            reject(new Error(`Failed to parse ZAP response: ${error.message}`));
          }
        });
      }).on('error', (error) => {
        reject(new Error(`ZAP connection failed: ${error.message}`));
      });
    });
  }

  /**
   * Check if ZAP is running
   */
  async checkStatus() {
    try {
      await this.makeRequest('/JSON/core/view/version/');
      return { success: true, running: true };
    } catch (error) {
      return { success: false, running: false, error: error.message };
    }
  }

  /**
   * Start spider scan
   */
  async startSpider(url, maxChildren = null) {
    try {
      const params = { url };
      if (maxChildren) params.maxChildren = maxChildren;
      
      const result = await this.makeRequest('/JSON/spider/action/scan/', params);
      return {
        success: true,
        scanId: result.scan,
        message: 'Spider scan started successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check spider scan status
   */
  async getSpiderStatus(scanId) {
    try {
      const result = await this.makeRequest('/JSON/spider/view/status/', { scanId });
      return {
        success: true,
        status: parseInt(result.status),
        complete: parseInt(result.status) >= 100
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Start active scan
   */
  async startActiveScan(url, recurse = true, inScopeOnly = false) {
    try {
      const params = { url, recurse, inScopeOnly };
      const result = await this.makeRequest('/JSON/ascan/action/scan/', params);
      return {
        success: true,
        scanId: result.scan,
        message: 'Active scan started successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Check active scan status
   */
  async getActiveScanStatus(scanId) {
    try {
      const result = await this.makeRequest('/JSON/ascan/view/status/', { scanId });
      return {
        success: true,
        status: parseInt(result.status),
        complete: parseInt(result.status) >= 100
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get scan alerts
   */
  async getAlerts(baseurl = null, start = null, count = null) {
    try {
      const params = {};
      if (baseurl) params.baseurl = baseurl;
      if (start !== null) params.start = start;
      if (count !== null) params.count = count;

      const result = await this.makeRequest('/JSON/core/view/alerts/', params);
      
      const alerts = result.alerts || [];
      const summary = {
        total: alerts.length,
        high: alerts.filter(a => a.risk === 'High').length,
        medium: alerts.filter(a => a.risk === 'Medium').length,
        low: alerts.filter(a => a.risk === 'Low').length,
        informational: alerts.filter(a => a.risk === 'Informational').length
      };

      return {
        success: true,
        alerts: alerts.map(alert => ({
          id: alert.id,
          alert: alert.alert,
          risk: alert.risk,
          confidence: alert.confidence,
          url: alert.url,
          param: alert.param,
          attack: alert.attack,
          evidence: alert.evidence,
          description: alert.description,
          solution: alert.solution,
          reference: alert.reference,
          cweid: alert.cweid,
          wascid: alert.wascid
        })),
        summary
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate HTML report
   */
  async generateHTMLReport() {
    try {
      const result = await this.makeRequest('/OTHER/core/other/htmlreport/');
      return {
        success: true,
        report: result
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get scan URLs
   */
  async getScannedURLs() {
    try {
      const result = await this.makeRequest('/JSON/core/view/urls/');
      return {
        success: true,
        urls: result.urls || []
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Clear ZAP session
   */
  async clearSession() {
    try {
      await this.makeRequest('/JSON/core/action/newSession/');
      return {
        success: true,
        message: 'Session cleared successfully'
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Perform full scan (spider + active scan)
   */
  async performFullScan(url, onProgress) {
    const results = {
      url,
      timestamp: new Date().toISOString(),
      spider: null,
      activeScan: null,
      alerts: null
    };

    try {
      // Step 1: Spider Scan
      if (onProgress) onProgress({ stage: 'spider', status: 'starting' });
      const spiderResult = await this.startSpider(url);
      
      if (!spiderResult.success) {
        throw new Error(`Spider scan failed: ${spiderResult.error}`);
      }

      results.spider = { scanId: spiderResult.scanId };

      // Wait for spider to complete
      let spiderComplete = false;
      while (!spiderComplete) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        const status = await this.getSpiderStatus(spiderResult.scanId);
        
        if (onProgress) {
          onProgress({ 
            stage: 'spider', 
            status: 'running', 
            progress: status.status 
          });
        }

        spiderComplete = status.complete;
      }

      if (onProgress) onProgress({ stage: 'spider', status: 'completed' });

      // Step 2: Active Scan
      if (onProgress) onProgress({ stage: 'activeScan', status: 'starting' });
      const activeScanResult = await this.startActiveScan(url);
      
      if (!activeScanResult.success) {
        throw new Error(`Active scan failed: ${activeScanResult.error}`);
      }

      results.activeScan = { scanId: activeScanResult.scanId };

      // Wait for active scan to complete
      let activeScanComplete = false;
      while (!activeScanComplete) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        const status = await this.getActiveScanStatus(activeScanResult.scanId);
        
        if (onProgress) {
          onProgress({ 
            stage: 'activeScan', 
            status: 'running', 
            progress: status.status 
          });
        }

        activeScanComplete = status.complete;
      }

      if (onProgress) onProgress({ stage: 'activeScan', status: 'completed' });

      // Step 3: Get Alerts
      if (onProgress) onProgress({ stage: 'alerts', status: 'fetching' });
      const alertsResult = await this.getAlerts(url);
      
      if (alertsResult.success) {
        results.alerts = alertsResult;
      }

      if (onProgress) onProgress({ stage: 'complete', status: 'success' });

      return {
        success: true,
        results
      };

    } catch (error) {
      if (onProgress) onProgress({ stage: 'error', status: 'failed', error: error.message });
      return {
        success: false,
        error: error.message,
        results
      };
    }
  }
}
