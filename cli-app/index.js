#!/usr/bin/env node

/**
 * ReconWizard CLI - OSINT Intelligence & ZAP Security Scanner
 * Command-line interface for security reconnaissance
 */

import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import Table from 'cli-table3';
import boxen from 'boxen';
import inquirer from 'inquirer';
import { config } from 'dotenv';
import { writeFileSync } from 'fs';
import { 
  querySubdomainsFromCrtSh, 
  queryShodan, 
  queryVirusTotal, 
  queryHaveIBeenPwned 
} from './osint-services.js';
import { ZAPScanner } from './zap-scanner.js';

// Load environment variables
config();

const program = new Command();

// ASCII Art Banner
const banner = `
╦═╗╔═╗╔═╗╔═╗╔╗╔  ╦ ╦╦╔═╗╔═╗╦═╗╔╦╗
╠╦╝║╣ ║  ║ ║║║║  ║║║║╔═╝╠═╣╠╦╝ ║║
╩╚═╚═╝╚═╝╚═╝╝╚╝  ╚╩╝╩╚═╝╩ ╩╩╚══╩╝
OSINT & Security Scanner CLI
`;

console.log(chalk.green(banner));

// Configure CLI
program
  .name('reconwizard')
  .description('OSINT Intelligence & ZAP Security Scanner CLI')
  .version('1.0.0');

// ============================================
// OSINT Commands
// ============================================

// Subdomain Discovery Command
program
  .command('subdomains <domain>')
  .alias('sub')
  .description('Discover subdomains using certificate transparency logs (crt.sh)')
  .option('-o, --output <file>', 'Save results to JSON file')
  .option('-a, --active-only', 'Show only subdomains with active certificates')
  .option('-e, --expired-only', 'Show only subdomains with expired certificates')
  .action(async (domain, options) => {
    const spinner = ora(`Querying crt.sh for ${chalk.cyan(domain)}...`).start();
    
    try {
      const result = await querySubdomainsFromCrtSh(domain);
      spinner.stop();

      if (!result.success) {
        console.log(chalk.red(`\n✗ Query failed: ${result.error}\n`));
        return;
      }

      // Filter results based on options
      let subdomains = result.subdomains;
      if (options.activeOnly) {
        subdomains = subdomains.filter(s => s.hasActiveCert);
      }
      if (options.expiredOnly) {
        subdomains = subdomains.filter(s => !s.hasActiveCert);
      }

      // Display statistics
      console.log(boxen(
        chalk.bold.green('Subdomain Discovery Results\n\n') +
        `Domain: ${chalk.cyan(domain)}\n` +
        `Total Subdomains: ${chalk.yellow(result.stats.totalSubdomains)}\n` +
        `Active Certificates: ${chalk.green(result.stats.activeSubdomains)}\n` +
        `Expired Only: ${chalk.red(result.stats.expiredOnly)}\n` +
        `Total Certificates: ${chalk.blue(result.stats.totalCertificates)}\n` +
        `Unique Issuers: ${chalk.magenta(result.stats.uniqueIssuers)}\n` +
        `Wildcard Certs: ${chalk.yellow(result.stats.wildcardCerts)}`,
        { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'green' }
      ));

      // Display subdomain table
      if (subdomains.length > 0) {
        const table = new Table({
          head: [
            chalk.cyan('Subdomain'),
            chalk.cyan('Status'),
            chalk.cyan('Certs'),
            chalk.cyan('First Seen')
          ],
          style: { head: [], border: [] }
        });

        subdomains.slice(0, 50).forEach(sub => {
          table.push([
            sub.subdomain,
            sub.hasActiveCert ? chalk.green('✓ Active') : chalk.red('✗ Expired'),
            sub.certificateCount,
            new Date(sub.firstSeen).toLocaleDateString()
          ]);
        });

        console.log(table.toString());

        if (subdomains.length > 50) {
          console.log(chalk.gray(`\n... and ${subdomains.length - 50} more subdomains\n`));
        }
      }

      // Save to file if requested
      if (options.output) {
        writeFileSync(options.output, JSON.stringify(result, null, 2));
        console.log(chalk.green(`\n✓ Results saved to ${options.output}\n`));
      }

    } catch (error) {
      spinner.stop();
      console.log(chalk.red(`\n✗ Error: ${error.message}\n`));
    }
  });

// Shodan Scan Command
program
  .command('shodan <ip>')
  .description('Scan IP address using Shodan')
  .option('-o, --output <file>', 'Save results to JSON file')
  .action(async (ip, options) => {
    const apiKey = process.env.SHODAN_API_KEY;
    
    if (!apiKey) {
      console.log(chalk.red('\n✗ SHODAN_API_KEY not found in environment variables\n'));
      console.log(chalk.yellow('Please add SHODAN_API_KEY to your .env file\n'));
      return;
    }

    const spinner = ora(`Scanning ${chalk.cyan(ip)} with Shodan...`).start();
    
    try {
      const result = await queryShodan(ip, apiKey);
      spinner.stop();

      if (!result.success) {
        console.log(chalk.red(`\n✗ Scan failed: ${result.error}\n`));
        return;
      }

      const data = result.data;

      // Display summary
      console.log(boxen(
        chalk.bold.green('Shodan Scan Results\n\n') +
        `IP Address: ${chalk.cyan(data.ip)}\n` +
        `Organization: ${chalk.yellow(data.organization)}\n` +
        `ISP: ${chalk.yellow(data.isp)}\n` +
        `Location: ${chalk.blue(`${data.city}, ${data.country}`)}\n\n` +
        `Open Ports: ${chalk.green(data.statistics.totalPorts)}\n` +
        `Services: ${chalk.blue(data.statistics.totalServices)}\n` +
        `Vulnerabilities: ${data.statistics.vulnerabilityCount > 0 ? chalk.red(data.statistics.vulnerabilityCount) : chalk.green(data.statistics.vulnerabilityCount)}`,
        { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'green' }
      ));

      // Display services table
      if (data.services.length > 0) {
        console.log(chalk.bold('\nServices:'));
        const table = new Table({
          head: [
            chalk.cyan('Port'),
            chalk.cyan('Protocol'),
            chalk.cyan('Service'),
            chalk.cyan('Product'),
            chalk.cyan('Version')
          ],
          style: { head: [], border: [] }
        });

        data.services.slice(0, 20).forEach(service => {
          table.push([
            service.port,
            service.protocol,
            service.service,
            service.product,
            service.version || '-'
          ]);
        });

        console.log(table.toString());
      }

      // Display vulnerabilities if any
      if (data.vulnerabilities.length > 0) {
        console.log(chalk.bold.red('\nVulnerabilities:'));
        const vulnTable = new Table({
          head: [
            chalk.cyan('CVE'),
            chalk.cyan('CVSS'),
            chalk.cyan('Summary')
          ],
          style: { head: [], border: [] },
          colWidths: [20, 8, 60]
        });

        data.vulnerabilities.slice(0, 10).forEach(vuln => {
          vulnTable.push([
            vuln.cve,
            vuln.cvss >= 9.0 ? chalk.red(vuln.cvss) : 
            vuln.cvss >= 7.0 ? chalk.yellow(vuln.cvss) : 
            vuln.cvss,
            vuln.summary.substring(0, 57) + '...'
          ]);
        });

        console.log(vulnTable.toString());
      }

      // Save to file if requested
      if (options.output) {
        writeFileSync(options.output, JSON.stringify(result, null, 2));
        console.log(chalk.green(`\n✓ Results saved to ${options.output}\n`));
      }

    } catch (error) {
      spinner.stop();
      console.log(chalk.red(`\n✗ Error: ${error.message}\n`));
    }
  });

// VirusTotal Command
program
  .command('virustotal <domain>')
  .alias('vt')
  .description('Analyze domain using VirusTotal')
  .option('-o, --output <file>', 'Save results to JSON file')
  .action(async (domain, options) => {
    const apiKey = process.env.VIRUSTOTAL_API_KEY;
    
    if (!apiKey) {
      console.log(chalk.red('\n✗ VIRUSTOTAL_API_KEY not found in environment variables\n'));
      console.log(chalk.yellow('Please add VIRUSTOTAL_API_KEY to your .env file\n'));
      return;
    }

    const spinner = ora(`Analyzing ${chalk.cyan(domain)} with VirusTotal...`).start();
    
    try {
      const result = await queryVirusTotal(domain, apiKey);
      spinner.stop();

      if (!result.success) {
        console.log(chalk.red(`\n✗ Analysis failed: ${result.error}\n`));
        return;
      }

      const data = result.data;

      // Display summary
      const isMalicious = data.detectionStats.malicious > 0;
      console.log(boxen(
        chalk.bold.green('VirusTotal Analysis Results\n\n') +
        `Domain: ${chalk.cyan(data.domain)}\n` +
        `Reputation Score: ${data.reputation.score >= 0 ? chalk.green(data.reputation.score) : chalk.red(data.reputation.score)}\n\n` +
        chalk.bold('Detection Stats:\n') +
        `Malicious: ${data.detectionStats.malicious > 0 ? chalk.red(data.detectionStats.malicious) : chalk.green(data.detectionStats.malicious)}\n` +
        `Suspicious: ${data.detectionStats.suspicious > 0 ? chalk.yellow(data.detectionStats.suspicious) : chalk.green(data.detectionStats.suspicious)}\n` +
        `Harmless: ${chalk.green(data.detectionStats.harmless)}\n` +
        `Undetected: ${chalk.gray(data.detectionStats.undetected)}\n\n` +
        `Total Vendors: ${chalk.blue(data.statistics.totalVendors)}\n` +
        `Detection Ratio: ${isMalicious ? chalk.red(data.statistics.detectionRatio) : chalk.green(data.statistics.detectionRatio)}`,
        { 
          padding: 1, 
          margin: 1, 
          borderStyle: 'round', 
          borderColor: isMalicious ? 'red' : 'green' 
        }
      ));

      // Security Warning
      if (isMalicious) {
        console.log(chalk.bold.red('\n⚠  WARNING: This domain has been flagged as MALICIOUS!\n'));
      }

      // WHOIS Information
      if (data.whois) {
        console.log(chalk.bold('\nWHOIS Information:'));
        const whoisTable = new Table({
          style: { head: [], border: [] }
        });
        whoisTable.push(
          ['Registrar', data.whois.registrar],
          ['Creation Date', data.whois.creationDate || 'N/A'],
          ['Updated Date', data.whois.updatedDate || 'N/A'],
          ['Registrant', data.whois.registrant]
        );
        console.log(whoisTable.toString());
      }

      // Save to file if requested
      if (options.output) {
        writeFileSync(options.output, JSON.stringify(result, null, 2));
        console.log(chalk.green(`\n✓ Results saved to ${options.output}\n`));
      }

    } catch (error) {
      spinner.stop();
      console.log(chalk.red(`\n✗ Error: ${error.message}\n`));
    }
  });

// HaveIBeenPwned Command
program
  .command('hibp <email>')
  .description('Check email for data breaches using HaveIBeenPwned')
  .option('-o, --output <file>', 'Save results to JSON file')
  .action(async (email, options) => {
    const apiKey = process.env.HIBP_API_KEY;
    
    const spinner = ora(`Checking ${chalk.cyan(email)} for breaches...`).start();
    
    try {
      const result = await queryHaveIBeenPwned(email, apiKey);
      spinner.stop();

      if (!result.success) {
        console.log(chalk.red(`\n✗ Query failed: ${result.error}\n`));
        return;
      }

      if (result.breached) {
        console.log(boxen(
          chalk.bold.red('⚠  BREACH DETECTED!\n\n') +
          `Email: ${chalk.cyan(email)}\n` +
          `Breaches Found: ${chalk.red(result.count)}\n`,
          { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'red' }
        ));

        // Display breaches table
        const table = new Table({
          head: [
            chalk.cyan('Name'),
            chalk.cyan('Date'),
            chalk.cyan('Affected Accounts'),
            chalk.cyan('Data Classes')
          ],
          style: { head: [], border: [] },
          colWidths: [20, 12, 18, 40]
        });

        result.breaches.forEach(breach => {
          table.push([
            breach.name,
            breach.breach_date,
            breach.pwn_count ? breach.pwn_count.toLocaleString() : 'Unknown',
            breach.data_classes.slice(0, 3).join(', ')
          ]);
        });

        console.log(table.toString());
      } else {
        console.log(boxen(
          chalk.bold.green('✓ No Breaches Found\n\n') +
          `Email: ${chalk.cyan(email)}\n` +
          `Status: ${chalk.green('Safe')}`,
          { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'green' }
        ));
      }

      // Save to file if requested
      if (options.output) {
        writeFileSync(options.output, JSON.stringify(result, null, 2));
        console.log(chalk.green(`\n✓ Results saved to ${options.output}\n`));
      }

    } catch (error) {
      spinner.stop();
      console.log(chalk.red(`\n✗ Error: ${error.message}\n`));
    }
  });

// ============================================
// ZAP Scanner Commands
// ============================================

// ZAP Status Command
program
  .command('zap-status')
  .description('Check OWASP ZAP status')
  .action(async () => {
    const apiKey = process.env.ZAP_API_KEY;
    const host = process.env.ZAP_HOST || 'localhost';
    const port = process.env.ZAP_PORT || 8080;

    if (!apiKey) {
      console.log(chalk.red('\n✗ ZAP_API_KEY not found in environment variables\n'));
      console.log(chalk.yellow('Please add ZAP_API_KEY to your .env file\n'));
      return;
    }

    const scanner = new ZAPScanner(apiKey, host, port);
    const spinner = ora('Checking ZAP status...').start();

    try {
      const status = await scanner.checkStatus();
      spinner.stop();

      if (status.running) {
        console.log(boxen(
          chalk.bold.green('✓ ZAP is Running\n\n') +
          `Host: ${chalk.cyan(host)}\n` +
          `Port: ${chalk.yellow(port)}\n` +
          `Status: ${chalk.green('Connected')}`,
          { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'green' }
        ));
      } else {
        console.log(boxen(
          chalk.bold.red('✗ ZAP is Not Running\n\n') +
          `Error: ${chalk.red(status.error)}\n\n` +
          chalk.yellow('Please ensure ZAP is running and accessible'),
          { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'red' }
        ));
      }
    } catch (error) {
      spinner.stop();
      console.log(chalk.red(`\n✗ Error: ${error.message}\n`));
    }
  });

// ZAP Full Scan Command
program
  .command('zap-scan <url>')
  .description('Perform full ZAP security scan (spider + active scan)')
  .option('-o, --output <file>', 'Save results to JSON file')
  .action(async (url, options) => {
    const apiKey = process.env.ZAP_API_KEY;
    const host = process.env.ZAP_HOST || 'localhost';
    const port = process.env.ZAP_PORT || 8080;

    if (!apiKey) {
      console.log(chalk.red('\n✗ ZAP_API_KEY not found in environment variables\n'));
      console.log(chalk.yellow('Please add ZAP_API_KEY to your .env file\n'));
      return;
    }

    const scanner = new ZAPScanner(apiKey, host, port);
    let spinner;

    console.log(chalk.bold.green(`\nStarting ZAP Security Scan for ${chalk.cyan(url)}\n`));

    try {
      const result = await scanner.performFullScan(url, (progress) => {
        if (progress.stage === 'spider' && progress.status === 'starting') {
          spinner = ora('Starting spider scan...').start();
        } else if (progress.stage === 'spider' && progress.status === 'running') {
          spinner.text = `Spider scan in progress... ${progress.progress}%`;
        } else if (progress.stage === 'spider' && progress.status === 'completed') {
          spinner.succeed('Spider scan completed');
        } else if (progress.stage === 'activeScan' && progress.status === 'starting') {
          spinner = ora('Starting active scan...').start();
        } else if (progress.stage === 'activeScan' && progress.status === 'running') {
          spinner.text = `Active scan in progress... ${progress.progress}%`;
        } else if (progress.stage === 'activeScan' && progress.status === 'completed') {
          spinner.succeed('Active scan completed');
        } else if (progress.stage === 'alerts' && progress.status === 'fetching') {
          spinner = ora('Fetching security alerts...').start();
          spinner.stop();
        }
      });

      if (!result.success) {
        console.log(chalk.red(`\n✗ Scan failed: ${result.error}\n`));
        return;
      }

      const alerts = result.results.alerts;

      // Display summary
      console.log(boxen(
        chalk.bold.green('ZAP Security Scan Results\n\n') +
        `URL: ${chalk.cyan(url)}\n\n` +
        `Total Alerts: ${chalk.yellow(alerts.summary.total)}\n` +
        `High Risk: ${alerts.summary.high > 0 ? chalk.red(alerts.summary.high) : chalk.green(alerts.summary.high)}\n` +
        `Medium Risk: ${alerts.summary.medium > 0 ? chalk.yellow(alerts.summary.medium) : chalk.green(alerts.summary.medium)}\n` +
        `Low Risk: ${chalk.blue(alerts.summary.low)}\n` +
        `Informational: ${chalk.gray(alerts.summary.informational)}`,
        { padding: 1, margin: 1, borderStyle: 'round', borderColor: alerts.summary.high > 0 ? 'red' : 'green' }
      ));

      // Display high and medium risk alerts
      const criticalAlerts = alerts.alerts.filter(a => a.risk === 'High' || a.risk === 'Medium');
      
      if (criticalAlerts.length > 0) {
        console.log(chalk.bold('\nCritical Findings:'));
        const table = new Table({
          head: [
            chalk.cyan('Risk'),
            chalk.cyan('Alert'),
            chalk.cyan('URL'),
            chalk.cyan('Parameter')
          ],
          style: { head: [], border: [] },
          colWidths: [10, 30, 40, 20]
        });

        criticalAlerts.slice(0, 20).forEach(alert => {
          table.push([
            alert.risk === 'High' ? chalk.red(alert.risk) : chalk.yellow(alert.risk),
            alert.alert.substring(0, 27),
            alert.url.substring(0, 37) + '...',
            alert.param || '-'
          ]);
        });

        console.log(table.toString());
      }

      // Save to file if requested
      if (options.output) {
        writeFileSync(options.output, JSON.stringify(result.results, null, 2));
        console.log(chalk.green(`\n✓ Results saved to ${options.output}\n`));
      }

    } catch (error) {
      if (spinner) spinner.stop();
      console.log(chalk.red(`\n✗ Error: ${error.message}\n`));
    }
  });

// Interactive Mode Command
program
  .command('interactive')
  .alias('i')
  .description('Interactive mode with guided prompts')
  .action(async () => {
    console.log(chalk.bold.cyan('\n🔍 Welcome to ReconWizard Interactive Mode\n'));

    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'scanType',
        message: 'What would you like to scan?',
        choices: [
          { name: '🌐 Subdomain Discovery (crt.sh)', value: 'subdomains' },
          { name: '🔍 Shodan IP Scan', value: 'shodan' },
          { name: '🛡️  VirusTotal Domain Analysis', value: 'virustotal' },
          { name: '📧 HaveIBeenPwned Email Check', value: 'hibp' },
          { name: '⚡ ZAP Security Scan', value: 'zap' },
          { name: '❌ Exit', value: 'exit' }
        ]
      }
    ]);

    if (answers.scanType === 'exit') {
      console.log(chalk.green('\n👋 Goodbye!\n'));
      return;
    }

    let target, saveFile;

    // Get target based on scan type
    if (answers.scanType === 'subdomains' || answers.scanType === 'virustotal') {
      const domainAnswer = await inquirer.prompt([
        {
          type: 'input',
          name: 'domain',
          message: 'Enter target domain:',
          validate: (input) => input.trim().length > 0 || 'Domain is required'
        }
      ]);
      target = domainAnswer.domain;
    } else if (answers.scanType === 'shodan') {
      const ipAnswer = await inquirer.prompt([
        {
          type: 'input',
          name: 'ip',
          message: 'Enter target IP address:',
          validate: (input) => input.trim().length > 0 || 'IP address is required'
        }
      ]);
      target = ipAnswer.ip;
    } else if (answers.scanType === 'hibp') {
      const emailAnswer = await inquirer.prompt([
        {
          type: 'input',
          name: 'email',
          message: 'Enter email address:',
          validate: (input) => input.includes('@') || 'Valid email is required'
        }
      ]);
      target = emailAnswer.email;
    } else if (answers.scanType === 'zap') {
      const urlAnswer = await inquirer.prompt([
        {
          type: 'input',
          name: 'url',
          message: 'Enter target URL:',
          validate: (input) => input.startsWith('http') || 'URL must start with http:// or https://'
        }
      ]);
      target = urlAnswer.url;
    }

    // Ask if user wants to save results
    const saveAnswer = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'save',
        message: 'Save results to file?',
        default: false
      }
    ]);

    if (saveAnswer.save) {
      const fileAnswer = await inquirer.prompt([
        {
          type: 'input',
          name: 'filename',
          message: 'Enter filename:',
          default: `${answers.scanType}-${Date.now()}.json`
        }
      ]);
      saveFile = fileAnswer.filename;
    }

    // Execute the chosen scan
    console.log('');
    const command = saveFile ? `${answers.scanType} ${target} -o ${saveFile}` : `${answers.scanType} ${target}`;
    program.parse(['node', 'reconwizard', ...command.split(' ')], { from: 'user' });
  });

// Parse command line arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
