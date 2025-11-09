# ReconWizard CLI

🔍 **Command-line OSINT Intelligence & ZAP Security Scanner**

A powerful CLI tool for security reconnaissance, combining OSINT intelligence gathering and OWASP ZAP security scanning capabilities.

## Features

### 🌐 OSINT Intelligence
- **Subdomain Discovery** - Certificate transparency logs (crt.sh)
- **Shodan Scanner** - Infrastructure & vulnerability scanning
- **VirusTotal** - Domain reputation & threat intelligence
- **HaveIBeenPwned** - Email breach detection

### ⚡ Security Scanning
- **OWASP ZAP Integration** - Automated security scanning
- **Spider Crawling** - Discover all application endpoints
- **Active Scanning** - Detect security vulnerabilities
- **Alert Management** - Comprehensive vulnerability reports

## Installation

```bash
cd cli-app
npm install
```

## Configuration

Create a `.env` file in the cli-app directory:

```env
# OSINT API Keys
SHODAN_API_KEY=your_shodan_api_key_here
VIRUSTOTAL_API_KEY=your_virustotal_api_key_here
HIBP_API_KEY=your_hibp_api_key_here

# ZAP Configuration
ZAP_API_KEY=your_zap_api_key_here
ZAP_HOST=localhost
ZAP_PORT=8080
```

Copy `.env.example` to `.env` and add your API keys.

## Usage

### Interactive Mode (Recommended for Beginners)

```bash
npm start interactive
```

or

```bash
node index.js interactive
```

This will launch an interactive menu where you can choose scan types and enter targets.

### Command Line Usage

#### Subdomain Discovery
```bash
# Basic usage
npm start subdomains example.com

# Save results to file
npm start subdomains example.com -o results.json

# Show only active certificates
npm start subdomains example.com --active-only

# Show only expired certificates
npm start subdomains example.com --expired-only
```

#### Shodan IP Scan
```bash
# Basic usage
npm start shodan 8.8.8.8

# Save results to file
npm start shodan 8.8.8.8 -o shodan-results.json
```

#### VirusTotal Domain Analysis
```bash
# Basic usage
npm start virustotal example.com

# Alias
npm start vt example.com

# Save results
npm start vt example.com -o vt-results.json
```

#### HaveIBeenPwned Email Check
```bash
# Basic usage
npm start hibp test@example.com

# Save results
npm start hibp test@example.com -o breach-check.json
```

#### ZAP Security Scan
```bash
# Check ZAP status
npm start zap-status

# Full security scan (spider + active scan)
npm start zap-scan http://testphp.vulnweb.com

# Save scan results
npm start zap-scan http://testphp.vulnweb.com -o zap-scan.json
```

## Command Reference

### OSINT Commands

| Command | Alias | Description | API Key Required |
|---------|-------|-------------|------------------|
| `subdomains <domain>` | `sub` | Discover subdomains via crt.sh | No |
| `shodan <ip>` | - | Scan IP with Shodan | Yes |
| `virustotal <domain>` | `vt` | Analyze domain with VirusTotal | Yes |
| `hibp <email>` | - | Check email breaches | Optional |

### ZAP Commands

| Command | Description | Requirements |
|---------|-------------|--------------|
| `zap-status` | Check ZAP connection | ZAP running |
| `zap-scan <url>` | Full security scan | ZAP running |

### General Commands

| Command | Alias | Description |
|---------|-------|-------------|
| `interactive` | `i` | Interactive mode |
| `--help` | `-h` | Show help |
| `--version` | `-V` | Show version |

## Options

### Common Options
- `-o, --output <file>` - Save results to JSON file

### Subdomain Command Options
- `-a, --active-only` - Show only active certificates
- `-e, --expired-only` - Show only expired certificates

## Examples

### Example 1: Complete Subdomain Discovery
```bash
npm start subdomains google.com -o google-subdomains.json
```

Output:
- Statistics dashboard
- List of discovered subdomains
- Certificate information
- JSON export

### Example 2: Security Assessment with Shodan
```bash
npm start shodan 1.1.1.1 -o cloudflare-scan.json
```

Output:
- Open ports and services
- Detected vulnerabilities
- Technology stack
- Geographic information

### Example 3: Domain Reputation Check
```bash
npm start vt example.com
```

Output:
- Detection statistics
- Security vendor analysis
- WHOIS information
- SSL certificate details

### Example 4: Full ZAP Security Scan
```bash
npm start zap-scan http://testsite.com -o security-report.json
```

Output:
- Spider scan progress
- Active scan progress
- Security alerts by risk level
- Detailed vulnerability information

## Output Format

All commands support JSON export with the `-o` option:

```json
{
  "success": true,
  "source": "crt.sh",
  "domain": "example.com",
  "queriedAt": "2025-11-09T10:30:00.000Z",
  "stats": {
    "totalSubdomains": 145,
    "activeSubdomains": 120,
    "expiredOnly": 25
  },
  "subdomains": [...]
}
```

## Prerequisites

### For OSINT Features
- Node.js 18+ (ES Modules support)
- API Keys (optional, depending on services used)

### For ZAP Scanning
- OWASP ZAP installed and running
- ZAP API key configured
- ZAP running in daemon mode:
  ```bash
  zap.sh -daemon -host 0.0.0.0 -port 8080 -config api.key=your_api_key
  ```

## API Key Setup

### Shodan
1. Sign up at https://account.shodan.io/register
2. Get API key from https://account.shodan.io/
3. Add to `.env` file

### VirusTotal
1. Sign up at https://www.virustotal.com/gui/join-us
2. Get API key from https://www.virustotal.com/gui/user/[username]/apikey
3. Add to `.env` file

### HaveIBeenPwned (Optional)
1. Purchase API key at https://haveibeenpwned.com/API/Key
2. Add to `.env` file (optional, rate-limited without key)

### OWASP ZAP
1. Install ZAP from https://www.zaproxy.org/download/
2. Generate API key in ZAP: Tools → Options → API
3. Add to `.env` file

## Troubleshooting

### "API key required" Error
- Ensure your `.env` file exists and contains valid API keys
- Check that the `.env` file is in the `cli-app` directory

### ZAP Connection Failed
- Verify ZAP is running: `npm start zap-status`
- Check ZAP host and port in `.env` file
- Ensure ZAP API key is correct

### Rate Limiting
- HaveIBeenPwned: 1 request per 1.5 seconds without API key
- VirusTotal: 4 requests per minute (free tier)
- Shodan: 1 request per second

## Color-Coded Output

The CLI uses color coding for better readability:
- 🟢 **Green** - Success, safe, active
- 🔴 **Red** - Errors, vulnerabilities, malicious
- 🟡 **Yellow** - Warnings, medium risk
- 🔵 **Blue** - Information, metadata
- ⚪ **Gray** - Undetected, neutral

## Tips

1. **Use Interactive Mode** for guided workflows
2. **Save results** with `-o` flag for later analysis
3. **Check ZAP status** before running scans
4. **Combine tools** for comprehensive reconnaissance
5. **Export to JSON** for integration with other tools

## Project Structure

```
cli-app/
├── index.js              # Main CLI application
├── osint-services.js     # OSINT API integrations
├── zap-scanner.js        # ZAP scanner module
├── package.json          # Dependencies
├── .env                  # Configuration (create this)
├── .env.example          # Example configuration
└── README.md            # This file
```

## License

MIT

## Author

TheLobe

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Disclaimer

This tool is for educational and authorized security testing purposes only. Always obtain proper authorization before scanning targets you don't own.
