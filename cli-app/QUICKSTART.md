# ReconWizard CLI - Quick Start Guide

## ✅ Installation Complete!

Your CLI application is now installed and ready to use!

## 📋 What's Been Set Up

- ✅ All dependencies installed (108 packages)
- ✅ Environment configuration copied from backend
- ✅ CLI commands tested and working
- ✅ Beautiful ASCII art and colored output

## 🚀 Quick Start

### 1. Test the CLI (No API Key Needed)

```bash
# Discover subdomains (uses free crt.sh service)
reconwizard.bat subdomains example.com

# Or use the short alias
rw.bat subdomains example.com

# Save results to file
rw.bat subdomains example.com -o results.json

# Show only expired certificates
rw.bat subdomains example.com --expired-only
```

### 2. Interactive Mode

```bash
# Launch interactive wizard
reconwizard.bat interactive

# Or with short alias
rw.bat interactive
```

This will guide you through:
- Choosing scan type (OSINT or ZAP)
- Entering target (domain/IP/URL)
- Selecting specific services
- Saving results

### 3. Using OSINT Commands

```bash
# Shodan scan (requires API key)
rw.bat shodan 8.8.8.8

# VirusTotal analysis (requires API key)
rw.bat virustotal example.com
rw.bat vt example.com  # alias

# Check email breaches (optional API key)
rw.bat hibp test@example.com
```

### 4. Using ZAP Scanner

```bash
# First, start OWASP ZAP in daemon mode:
# Windows: zap.bat -daemon -host 0.0.0.0 -port 8080 -config api.key=your_key

# Check ZAP status
rw.bat zap-status

# Run full security scan
rw.bat zap-scan http://testphp.vulnweb.com
```

## 🎨 Features You'll Love

### Color-Coded Output
- 🟢 **Green** - Success, active certificates
- 🔴 **Red** - Errors, high risk vulnerabilities
- 🟡 **Yellow** - Warnings, medium risk
- 🔵 **Blue** - Information and metadata
- ⚪ **Gray** - Neutral data

### Loading Animations
Watch animated spinners while scans are in progress:
```
⠋ Querying crt.sh for subdomains...
⠙ Spidering target (45%)...
⠹ Active scanning (78%)...
```

### Beautiful Tables
All results displayed in clean ASCII tables:
```
┌──────────────────┬─────────┬───────┬────────────┐
│ Subdomain        │ Status  │ Certs │ First Seen │
├──────────────────┼─────────┼───────┼────────────┤
│ www.example.com  │ ✓ Active│ 12    │ 15/1/2024  │
└──────────────────┴─────────┴───────┴────────────┘
```

### Boxed Summaries
Key statistics in bordered boxes:
```
   ╭─────────────────────────────╮
   │  Total Subdomains: 189      │
   │  Active Certificates: 0     │
   │  Wildcard Certs: 571        │
   ╰─────────────────────────────╯
```

## 📝 Your Current API Keys

Your `.env` file already contains:
- ✅ SHODAN_API_KEY (configured)
- ✅ VIRUSTOTAL_API_KEY (configured)
- ⚠️ ZAP_API_KEY (needs configuration if you want to use ZAP)

## 🔧 Configure ZAP (Optional)

If you want to use the ZAP security scanner:

1. **Install OWASP ZAP**
   - Download from: https://www.zaproxy.org/download/

2. **Generate API Key**
   - Open ZAP
   - Go to: Tools → Options → API
   - Copy the API key

3. **Add to .env file**
   ```env
   ZAP_API_KEY=your_zap_api_key_here
   ZAP_HOST=localhost
   ZAP_PORT=8080
   ```

4. **Start ZAP in daemon mode**
   ```bash
   # Linux/Mac
   zap.sh -daemon -host 0.0.0.0 -port 8080 -config api.key=your_key

   # Windows
   zap.bat -daemon -host 0.0.0.0 -port 8080 -config api.key=your_key
   ```

## 📖 Command Examples

### Example 1: Comprehensive Subdomain Discovery
```bash
rw.bat subdomains microsoft.com -o microsoft.json
```
Output: Statistics box + table of 200+ subdomains + JSON file

### Example 2: IP Intelligence with Shodan
```bash
rw.bat shodan 1.1.1.1
```
Output: Open ports, services, vulnerabilities, geo location

### Example 3: Domain Reputation
```bash
rw.bat vt google.com -o google-reputation.json
```
Output: Malicious/suspicious/clean detections, WHOIS data, SSL info

### Example 4: Security Breach Check
```bash
rw.bat hibp user@example.com
```
Output: List of breaches, affected accounts, breach dates

### Example 5: Full Security Scan
```bash
rw.bat zap-scan http://testsite.com -o security-report.json
```
Output: Spider progress → Active scan progress → Vulnerability table

## 🎯 Tips for Best Results

1. **Start with Interactive Mode**
   - Run `rw.bat interactive` for guided workflow
   - Great for learning all available options

2. **Use Filters**
   - `--active-only` for current subdomains only
   - `--expired-only` for historical data

3. **Save Everything**
   - Always use `-o filename.json` for important scans
   - JSON format allows further analysis with other tools

4. **Check Status First**
   - Run `rw.bat zap-status` before scanning
   - Ensures ZAP is running and configured correctly

5. **Combine Tools**
   - Use subdomain discovery → Shodan for each IP → VirusTotal
   - Build complete reconnaissance report

## 🌟 Windows Command Aliases

We've created 3 batch files for easy access:

```bash
reconwizard.bat [command]  # Full name
rw.bat [command]           # Short alias (recommended)
recon.bat [command]        # Alternative alias
```

All work the same way - use whichever you prefer!

## 📚 Full Documentation

See `README.md` for complete documentation including:
- All available commands and options
- API key setup guides
- Troubleshooting tips
- Output format details
- Rate limiting information

## 🎉 You're All Set!

Your CLI is ready to use. Start with:
```bash
rw.bat interactive
```

or

```bash
rw.bat subdomains google.com
```

**Note for Windows Users:** 
- Use `reconwizard.bat`, `rw.bat`, or `recon.bat` instead of `node index.js`
- All commands work from the `cli-app` directory
- The batch files automatically find Node.js for you

Happy hacking! 🔍🛡️
