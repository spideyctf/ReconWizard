/**
 * OSINT Services Module for ReconWizard
 * Integrates multiple Open Source Intelligence sources
 */

import https from 'https';
import http from 'http';

// ============================================
// Certificate Transparency (crt.sh)
// FREE - No API key required
// ============================================

/**
 * Query crt.sh for subdomains via certificate transparency logs
 * Enhanced version with full certificate details
 * @param {string} domain - Target domain
 * @returns {Promise<Object>} Detailed certificate and subdomain data
 */
async function querySubdomainsFromCrtSh(domain) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'crt.sh',
      path: `/?q=%.${domain}&output=json`,
      method: 'GET',
      headers: {
        'User-Agent': 'ReconWizard/1.0'
      },
      timeout: 30000 // 30 second timeout
    };

    https.get(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          if (res.statusCode === 200) {
            const certificates = JSON.parse(data);
            const subdomainMap = new Map(); // Track unique subdomains with their certificate details
            const certificateDetails = [];
            const now = new Date();

            certificates.forEach(cert => {
              if (cert.name_value) {
                const names = cert.name_value.split('\n');
                const notBefore = cert.not_before ? new Date(cert.not_before) : null;
                const notAfter = cert.not_after ? new Date(cert.not_after) : null;
                const isExpired = notAfter ? notAfter < now : false;
                const isWildcard = cert.name_value.includes('*');

                // Store certificate details
                const certDetail = {
                  id: cert.id,
                  certId: cert.id,
                  loggedAt: cert.entry_timestamp,
                  notBefore: cert.not_before,
                  notAfter: cert.not_after,
                  commonName: cert.common_name,
                  nameValue: cert.name_value,
                  issuerName: cert.issuer_name,
                  isExpired: isExpired,
                  isWildcard: isWildcard,
                  daysUntilExpiry: notAfter ? Math.ceil((notAfter - now) / (1000 * 60 * 60 * 24)) : null
                };

                certificateDetails.push(certDetail);

                // Extract and process individual subdomains
                names.forEach(name => {
                  name = name.trim().toLowerCase();
                  
                  // Skip wildcards and non-matching domains
                  if (name.startsWith('*') || !name.includes(domain)) {
                    return;
                  }

                  // Add or update subdomain entry
                  if (!subdomainMap.has(name)) {
                    subdomainMap.set(name, {
                      subdomain: name,
                      firstSeen: cert.entry_timestamp || cert.not_before,
                      lastSeen: cert.entry_timestamp || cert.not_before,
                      certificateCount: 1,
                      issuers: new Set([cert.issuer_ca_id]),
                      issuerNames: new Set([cert.issuer_name]),
                      hasExpiredCert: isExpired,
                      hasActiveCert: !isExpired,
                      isWildcard: false
                    });
                  } else {
                    const existing = subdomainMap.get(name);
                    existing.certificateCount++;
                    existing.issuers.add(cert.issuer_ca_id);
                    existing.issuerNames.add(cert.issuer_name);
                    if (isExpired) existing.hasExpiredCert = true;
                    if (!isExpired) existing.hasActiveCert = true;
                    
                    // Update first/last seen
                    const certDate = cert.entry_timestamp || cert.not_before;
                    if (certDate < existing.firstSeen) existing.firstSeen = certDate;
                    if (certDate > existing.lastSeen) existing.lastSeen = certDate;
                  }
                });
              }
            });

            // Convert Map to array and format issuer names
            const subdomains = Array.from(subdomainMap.values()).map(sub => ({
              ...sub,
              issuerNames: Array.from(sub.issuerNames),
              issuers: Array.from(sub.issuers)
            }));

            // Sort by subdomain name
            subdomains.sort((a, b) => a.subdomain.localeCompare(b.subdomain));

            // Calculate statistics
            const stats = {
              totalSubdomains: subdomains.length,
              totalCertificates: certificateDetails.length,
              activeSubdomains: subdomains.filter(s => s.hasActiveCert).length,
              expiredOnly: subdomains.filter(s => s.hasExpiredCert && !s.hasActiveCert).length,
              uniqueIssuers: new Set(certificateDetails.map(c => c.issuerName)).size,
              wildcardCerts: certificateDetails.filter(c => c.isWildcard).length
            };

            resolve({
              success: true,
              source: 'crt.sh',
              domain: domain,
              queriedAt: new Date().toISOString(),
              stats: stats,
              subdomains: subdomains,
              certificates: certificateDetails.slice(0, 100), // Limit to 100 most recent certificates for performance
              count: subdomains.length
            });
          } else {
            resolve({
              success: false,
              source: 'crt.sh',
              error: `HTTP ${res.statusCode}`,
              subdomains: [],
              certificates: []
            });
          }
        } catch (error) {
          resolve({
            success: false,
            source: 'crt.sh',
            error: error.message,
            subdomains: [],
            certificates: []
          });
        }
      });
    }).on('error', (error) => {
      resolve({
        success: false,
        source: 'crt.sh',
        error: error.message,
        subdomains: [],
        certificates: []
      });
    });
  });
}

// ============================================
// Shodan API
// OPTIONAL - Requires API key
// ============================================

/**
 * Query Shodan for comprehensive host information
 * Enhanced version with full infrastructure data
 * @param {string} ip - Target IP address
 * @param {string} apiKey - Shodan API key
 * @returns {Promise<Object>} Detailed host information from Shodan
 */
async function queryShodan(ip, apiKey) {
  if (!apiKey) {
    return {
      success: false,
      source: 'Shodan',
      error: 'API key required',
      data: null
    };
  }

  return new Promise((resolve) => {
    const options = {
      hostname: 'api.shodan.io',
      path: `/shodan/host/${ip}?key=${apiKey}`,
      method: 'GET',
      headers: {
        'User-Agent': 'ReconWizard/1.0'
      },
      timeout: 30000
    };

    https.get(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          
          if (res.statusCode === 200) {
            // Process services data
            const services = (result.data || []).map(service => ({
              port: service.port,
              protocol: service.transport || 'tcp',
              product: service.product || 'Unknown',
              version: service.version || '',
              banner: service.data ? service.data.substring(0, 200) : '',
              service: service._shodan?.module || service.product || 'unknown',
              timestamp: service.timestamp,
              // HTTP specific data
              http: service.http ? {
                server: service.http.server,
                title: service.http.title,
                statusCode: service.http.status,
                location: service.http.location,
                robots: service.http.robots,
                favicon: service.http.favicon ? service.http.favicon.hash : null
              } : null,
              // SSL/TLS data
              ssl: service.ssl ? {
                versions: service.ssl.versions || [],
                cipher: service.ssl.cipher ? service.ssl.cipher.name : null,
                cert: service.ssl.cert ? {
                  subject: service.ssl.cert.subject,
                  issuer: service.ssl.cert.issuer,
                  expired: service.ssl.cert.expired,
                  expires: service.ssl.cert.expires,
                  fingerprint: service.ssl.cert.fingerprint
                } : null
              } : null,
              // Operating System
              os: service.os || null,
              // Tags
              tags: service.tags || []
            }));

            // Extract unique technologies
            const technologies = new Set();
            const webServers = new Set();
            const operatingSystems = new Set();
            
            services.forEach(service => {
              if (service.product && service.product !== 'Unknown') {
                technologies.add(service.product + (service.version ? ` ${service.version}` : ''));
              }
              if (service.http?.server) {
                webServers.add(service.http.server);
              }
              if (service.os) {
                operatingSystems.add(service.os);
              }
            });

            // Process vulnerabilities
            const vulnerabilities = result.vulns ? Object.keys(result.vulns).map(cve => ({
              cve: cve,
              cvss: result.vulns[cve]?.cvss || 0,
              summary: result.vulns[cve]?.summary || 'No description available',
              verified: result.vulns[cve]?.verified || false
            })) : [];

            // Sort vulnerabilities by CVSS score
            vulnerabilities.sort((a, b) => b.cvss - a.cvss);

            // Calculate statistics
            const stats = {
              totalPorts: result.ports ? result.ports.length : 0,
              totalServices: services.length,
              httpServices: services.filter(s => s.http !== null).length,
              sslServices: services.filter(s => s.ssl !== null).length,
              vulnerabilityCount: vulnerabilities.length,
              criticalVulns: vulnerabilities.filter(v => v.cvss >= 9.0).length,
              highVulns: vulnerabilities.filter(v => v.cvss >= 7.0 && v.cvss < 9.0).length,
              mediumVulns: vulnerabilities.filter(v => v.cvss >= 4.0 && v.cvss < 7.0).length,
              lowVulns: vulnerabilities.filter(v => v.cvss < 4.0).length
            };

            resolve({
              success: true,
              source: 'Shodan',
              queriedAt: new Date().toISOString(),
              data: {
                // Basic Information
                ip: result.ip_str,
                hostnames: result.hostnames || [],
                domains: result.domains || [],
                
                // Organization & Network
                organization: result.org || 'Unknown',
                isp: result.isp || 'Unknown',
                asn: result.asn || 'Unknown',
                
                // Geographic Data
                country: result.country_name || 'Unknown',
                countryCode: result.country_code || 'Unknown',
                city: result.city || 'Unknown',
                region: result.region_code || 'Unknown',
                postalCode: result.postal_code || '',
                latitude: result.latitude || null,
                longitude: result.longitude || null,
                
                // Infrastructure
                ports: result.ports || [],
                services: services,
                operatingSystems: Array.from(operatingSystems),
                
                // Technology Stack
                technologies: Array.from(technologies),
                webServers: Array.from(webServers),
                
                // Security
                vulnerabilities: vulnerabilities,
                tags: result.tags || [],
                
                // Metadata
                lastUpdate: result.last_update,
                statistics: stats
              }
            });
          } else if (res.statusCode === 404) {
            resolve({
              success: false,
              source: 'Shodan',
              error: 'No information available for this IP',
              data: null
            });
          } else if (res.statusCode === 401) {
            resolve({
              success: false,
              source: 'Shodan',
              error: 'Invalid API key',
              data: null
            });
          } else {
            resolve({
              success: false,
              source: 'Shodan',
              error: `HTTP ${res.statusCode}: ${result.error || 'Unknown error'}`,
              data: null
            });
          }
        } catch (error) {
          resolve({
            success: false,
            source: 'Shodan',
            error: error.message,
            data: null
          });
        }
      });
    }).on('error', (error) => {
      resolve({
        success: false,
        source: 'Shodan',
        error: error.message,
        data: null
      });
    });
  });
}

// ============================================
// VirusTotal API}

// ============================================
// VirusTotal API
// OPTIONAL - Requires API key
// ============================================

/**
 * Query VirusTotal for comprehensive domain intelligence
 * @param {string} domain - Target domain
 * @param {string} apiKey - VirusTotal API key
 * @returns {Promise<Object>} Comprehensive domain intelligence data
 */
async function queryVirusTotal(domain, apiKey) {
  if (!apiKey) {
    return {
      success: false,
      source: 'VirusTotal',
      error: 'API key required',
      data: null,
      queriedAt: new Date().toISOString()
    };
  }

  return new Promise((resolve) => {
    const options = {
      hostname: 'www.virustotal.com',
      path: `/api/v3/domains/${domain}`,
      method: 'GET',
      headers: {
        'x-apikey': apiKey,
        'User-Agent': 'ReconWizard/1.0'
      }
    };

    https.get(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          
          if (res.statusCode === 200 && result.data) {
            const attr = result.data.attributes;
            
            // Parse WHOIS information
            const whois = {
              registrar: attr.whois?.match(/Registrar:\s*(.+)/i)?.[1] || 'Unknown',
              creationDate: (attr.creation_date && !isNaN(attr.creation_date)) ? new Date(attr.creation_date * 1000).toISOString() : null,
              updatedDate: (attr.whois_date && !isNaN(attr.whois_date)) ? new Date(attr.whois_date * 1000).toISOString() : null,
              expirationDate: attr.whois?.match(/Expir(?:y|ation) Date:\s*(.+)/i)?.[1] || null,
              registrant: attr.whois?.match(/Registrant Organization:\s*(.+)/i)?.[1] || 'Unknown',
              nameServers: attr.whois?.match(/Name Server:\s*(.+)/gi)?.map(ns => ns.replace(/Name Server:\s*/i, '').trim()) || []
            };

            // Parse DNS resolutions
            const dnsRecords = {
              A: [],
              AAAA: [],
              MX: [],
              NS: [],
              TXT: [],
              CNAME: []
            };

            if (attr.last_dns_records) {
              attr.last_dns_records.forEach(record => {
                const recordType = record.type;
                const recordData = {
                  value: record.value,
                  ttl: record.ttl,
                  timestamp: (record.timestamp && !isNaN(record.timestamp)) ? new Date(record.timestamp * 1000).toISOString() : null
                };
                
                if (dnsRecords[recordType]) {
                  dnsRecords[recordType].push(recordData);
                }
              });
            }

            // Detection statistics
            const detectionStats = {
              malicious: attr.last_analysis_stats?.malicious || 0,
              suspicious: attr.last_analysis_stats?.suspicious || 0,
              harmless: attr.last_analysis_stats?.harmless || 0,
              undetected: attr.last_analysis_stats?.undetected || 0,
              timeout: attr.last_analysis_stats?.timeout || 0
            };

            const totalDetections = Object.values(detectionStats).reduce((sum, val) => sum + val, 0);
            const detectionPercentages = {
              malicious: totalDetections > 0 ? ((detectionStats.malicious / totalDetections) * 100).toFixed(1) : '0.0',
              suspicious: totalDetections > 0 ? ((detectionStats.suspicious / totalDetections) * 100).toFixed(1) : '0.0',
              harmless: totalDetections > 0 ? ((detectionStats.harmless / totalDetections) * 100).toFixed(1) : '0.0',
              undetected: totalDetections > 0 ? ((detectionStats.undetected / totalDetections) * 100).toFixed(1) : '0.0'
            };

            // Categories from security vendors
            const categories = Object.entries(attr.categories || {}).map(([vendor, category]) => ({
              vendor,
              category
            }));

            // Reputation and community votes
            const reputation = {
              score: attr.reputation || 0,
              harmlessVotes: attr.total_votes?.harmless || 0,
              maliciousVotes: attr.total_votes?.malicious || 0
            };

            // SSL certificates
            const sslCertificates = (attr.last_https_certificate || attr.https_certificate) ? [{
              issuer: attr.last_https_certificate?.issuer?.O || attr.https_certificate?.issuer?.O || 'Unknown',
              subject: attr.last_https_certificate?.subject?.CN || attr.https_certificate?.subject?.CN || 'Unknown',
              validFrom: (attr.last_https_certificate?.validity?.not_before && !isNaN(attr.last_https_certificate.validity.not_before))
                ? new Date(attr.last_https_certificate.validity.not_before * 1000).toISOString()
                : null,
              validTo: (attr.last_https_certificate?.validity?.not_after && !isNaN(attr.last_https_certificate.validity.not_after))
                ? new Date(attr.last_https_certificate.validity.not_after * 1000).toISOString()
                : null,
              serialNumber: attr.last_https_certificate?.serial_number || attr.https_certificate?.serial_number || 'Unknown',
              thumbprint: attr.last_https_certificate?.thumbprint || attr.https_certificate?.thumbprint || 'Unknown',
              version: attr.last_https_certificate?.version || attr.https_certificate?.version || 'Unknown'
            }] : [];

            // Popularity rankings
            const popularity = {
              alexaRank: attr.popularity_ranks?.Alexa?.rank || null,
              alexaTimestamp: (attr.popularity_ranks?.Alexa?.timestamp && !isNaN(attr.popularity_ranks.Alexa.timestamp))
                ? new Date(attr.popularity_ranks.Alexa.timestamp * 1000).toISOString()
                : null,
              ciscoUmbrellaRank: attr.popularity_ranks?.['Cisco Umbrella']?.rank || null,
              majesticRank: attr.popularity_ranks?.Majestic?.rank || null
            };

            // Statistics
            const statistics = {
              totalVendors: totalDetections,
              detectionRatio: `${detectionStats.malicious + detectionStats.suspicious}/${totalDetections}`,
              lastAnalysisDate: (attr.last_analysis_date && !isNaN(attr.last_analysis_date)) ? new Date(attr.last_analysis_date * 1000).toISOString() : null,
              totalSubdomains: 0, // Will be populated by subdomain query
              totalCategories: categories.length,
              totalDNSRecords: Object.values(dnsRecords).reduce((sum, records) => sum + records.length, 0),
              totalSSLCerts: sslCertificates.length,
              communityScore: reputation.harmlessVotes - reputation.maliciousVotes
            };

            resolve({
              success: true,
              source: 'VirusTotal',
              queriedAt: new Date().toISOString(),
              data: {
                domain,
                whois,
                dnsRecords,
                detectionStats,
                detectionPercentages,
                categories,
                reputation,
                sslCertificates,
                popularity,
                statistics,
                // Additional metadata
                jarmFingerprint: attr.jarm || null,
                tags: attr.tags || [],
                lastModificationDate: (attr.last_modification_date && !isNaN(attr.last_modification_date))
                  ? new Date(attr.last_modification_date * 1000).toISOString()
                  : null
              }
            });
          } else {
            resolve({
              success: false,
              source: 'VirusTotal',
              error: result.error?.message || `HTTP ${res.statusCode}`,
              data: null,
              queriedAt: new Date().toISOString()
            });
          }
        } catch (error) {
          resolve({
            success: false,
            source: 'VirusTotal',
            error: error.message,
            data: null,
            queriedAt: new Date().toISOString()
          });
        }
      });
    }).on('error', (error) => {
      resolve({
        success: false,
        source: 'VirusTotal',
        error: error.message,
        data: null,
        queriedAt: new Date().toISOString()
      });
    });
  });
}

// ============================================
// HaveIBeenPwned API
// OPTIONAL - Requires API key for domain search
// ============================================

/**
 * Query HaveIBeenPwned for breach information
 * @param {string} email - Email address to check
 * @param {string} apiKey - HIBP API key (optional for some queries)
 * @returns {Promise<Object>} Breach information
 */
async function queryHaveIBeenPwned(email, apiKey) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'haveibeenpwned.com',
      path: `/api/v3/breachedaccount/${encodeURIComponent(email)}`,
      method: 'GET',
      headers: {
        'User-Agent': 'ReconWizard/1.0'
      }
    };

    if (apiKey) {
      options.headers['hibp-api-key'] = apiKey;
    }

    https.get(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          if (res.statusCode === 200) {
            const breaches = JSON.parse(data);
            resolve({
              success: true,
              source: 'HaveIBeenPwned',
              email: email,
              breached: true,
              count: breaches.length,
              breaches: breaches.map(breach => ({
                name: breach.Name,
                title: breach.Title,
                domain: breach.Domain,
                breach_date: breach.BreachDate,
                added_date: breach.AddedDate,
                pwn_count: breach.PwnCount,
                description: breach.Description,
                data_classes: breach.DataClasses
              }))
            });
          } else if (res.statusCode === 404) {
            resolve({
              success: true,
              source: 'HaveIBeenPwned',
              email: email,
              breached: false,
              count: 0,
              breaches: []
            });
          } else if (res.statusCode === 401) {
            resolve({
              success: false,
              source: 'HaveIBeenPwned',
              error: 'API key required or invalid',
              breached: null
            });
          } else {
            resolve({
              success: false,
              source: 'HaveIBeenPwned',
              error: `HTTP ${res.statusCode}`,
              breached: null
            });
          }
        } catch (error) {
          resolve({
            success: false,
            source: 'HaveIBeenPwned',
            error: error.message,
            breached: null
          });
        }
      });
    }).on('error', (error) => {
      resolve({
        success: false,
        source: 'HaveIBeenPwned',
        error: error.message,
        breached: null
      });
    });
  });
}

// ============================================
// Comprehensive OSINT Scan
// ============================================

/**
 * Perform comprehensive OSINT scan using all available sources
 * @param {Object} target - Target information {domain, ip, emails}
 * @param {Object} apiKeys - API keys {shodan, virustotal, haveibeenpwned}
 * @returns {Promise<Object>} Combined OSINT results
 */
async function performOSINTScan(target, apiKeys = {}) {
  const results = {
    timestamp: new Date().toISOString(),
    target: target,
    sources: {}
  };

  // Always run crt.sh (free, no API key needed)
  if (target.domain) {
    console.log(`[OSINT] Querying crt.sh for ${target.domain}...`);
    results.sources.crtsh = await querySubdomainsFromCrtSh(target.domain);
  }

  // Run Shodan if API key provided and IP available
  if (target.ip && apiKeys.shodan) {
    console.log(`[OSINT] Querying Shodan for ${target.ip}...`);
    results.sources.shodan = await queryShodan(target.ip, apiKeys.shodan);
  }

  // Run VirusTotal if API key provided
  if (target.domain && apiKeys.virustotal) {
    console.log(`[OSINT] Querying VirusTotal for ${target.domain}...`);
    results.sources.virustotal = await queryVirusTotal(target.domain, apiKeys.virustotal);
  }

  // Run HaveIBeenPwned if emails provided
  if (target.emails && target.emails.length > 0 && apiKeys.haveibeenpwned) {
    console.log(`[OSINT] Querying HaveIBeenPwned for ${target.emails.length} emails...`);
    results.sources.haveibeenpwned = [];
    
    for (const email of target.emails) {
      const result = await queryHaveIBeenPwned(email, apiKeys.haveibeenpwned);
      results.sources.haveibeenpwned.push(result);
      // Rate limiting - wait 1.5 seconds between requests
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }

  return results;
}

export {
  querySubdomainsFromCrtSh,
  queryShodan,
  queryVirusTotal,
  queryHaveIBeenPwned,
  performOSINTScan
};
