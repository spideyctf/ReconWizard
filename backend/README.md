# ReconWizard Backend Server

Node.js/Express backend server for the ReconWizard platform with OWASP ZAP integration and OSINT capabilities.

## Features

- **OWASP ZAP Integration**: Web application vulnerability scanning
- **OSINT Integration**: Multiple intelligence gathering sources
  - Certificate Transparency (crt.sh) - Always enabled
  - Shodan API - Optional
  - VirusTotal API - Optional  
  - HaveIBeenPwned API - Optional
- **RESTful API**: Clean API endpoints for frontend
- **Real-time Scanning**: Progress tracking and status updates

## Quick Start

### Prerequisites

- Node.js 16+ and npm
- (Optional) OWASP ZAP for vulnerability scanning
- (Optional) API keys for OSINT sources

### Installation

```bash
cd backend
npm install
```

### Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and add your API keys (optional):
```env
# Required for ZAP
ZAP_HOST=localhost
ZAP_PORT=8080
ZAP_KEY=your_zap_key

# Optional OSINT API Keys
SHODAN_API_KEY=your_shodan_key
VIRUSTOTAL_API_KEY=your_virustotal_key
HIBP_API_KEY=your_hibp_key
```

### Running the Server

```bash
npm start
```

Server will start on `http://localhost:3001`

## API Endpoints

### Health & Status

- `GET /api/health` - Server health check
- `GET /api/osint/status` - Check which OSINT sources are configured

### OSINT Endpoints

#### Certificate Transparency (crt.sh)
- `GET /api/osint/crtsh/:domain` - Discover subdomains via SSL certificates
- **No API key required**
- Example: `/api/osint/crtsh/example.com`

#### Shodan
- `GET /api/osint/shodan/:ip` - Get device and service information
- **Requires API key**
- Example: `/api/osint/shodan/8.8.8.8`

#### VirusTotal
- `GET /api/osint/virustotal/:domain` - Get domain reputation
- **Requires API key**
- Example: `/api/osint/virustotal/example.com`

#### HaveIBeenPwned
- `POST /api/osint/hibp` - Check if email was in a data breach
- **API key optional** (recommended for rate limits)
- Body: `{ "email": "test@example.com" }`

#### Comprehensive Scan
- `POST /api/osint/scan` - Run all enabled OSINT sources
- Body:
```json
{
  "target": {
    "domain": "example.com",
    "ip": "8.8.8.8",
    "emails": ["admin@example.com"]
  }
}
```

### ZAP/Scanning Endpoints

- `POST /api/start-scan` - Start a new vulnerability scan
- `GET /api/scan-status/:scanId` - Check scan progress
- `GET /api/zap/download-pdf-report` - Download scan report

## Getting API Keys

### Shodan
1. Create account at https://account.shodan.io/register
2. Get API key from https://account.shodan.io/
3. Free tier: 100 scan credits/month

### VirusTotal
1. Create account at https://www.virustotal.com/gui/join-us
2. Get API key from https://www.virustotal.com/gui/user/<username>/apikey
3. Free tier: 4 requests/minute

### HaveIBeenPwned
1. Purchase API key at https://haveibeenpwned.com/API/Key
2. $3.50/month
3. Not required for basic queries but recommended

## Response Formats

### crt.sh Response
```json
{
  "success": true,
  "source": "crt.sh",
  "count": 15,
  "subdomains": ["www.example.com", "mail.example.com", ...]
}
```

### Shodan Response
```json
{
  "success": true,
  "source": "Shodan",
  "data": {
    "ip": "8.8.8.8",
    "organization": "Google LLC",
    "country": "United States",
    "ports": [53, 443],
    "vulnerabilities": [],
    "services": [...]
  }
}
```

### VirusTotal Response
```json
{
  "success": true,
  "source": "VirusTotal",
  "data": {
    "domain": "example.com",
    "reputation": 0,
    "malicious": 0,
    "suspicious": 0,
    "harmless": 85,
    "categories": {...}
  }
}
```

### HaveIBeenPwned Response
```json
{
  "success": true,
  "source": "HaveIBeenPwned",
  "email": "test@example.com",
  "breached": true,
  "count": 2,
  "breaches": [...]
}
```

## Development

### Project Structure

```
backend/
├── server.js              # Main Express server
├── config.js              # Configuration & environment variables
├── osint-services.js      # OSINT integration module
├── package.json           # Dependencies
└── .env.example           # Environment variables template
```

### Adding New OSINT Sources

1. Add service function to `osint-services.js`
2. Add API key to `config.js`
3. Add endpoint to `server.js`
4. Update documentation

## Troubleshooting

### "API key not configured" errors
- Check `.env` file exists and has correct API keys
- Restart server after adding API keys

### crt.sh timeouts
- crt.sh is a free service and may be slow
- Results are cached where possible
- Consider rate limiting for production use

### Rate limiting
- Shodan: 1 request/second
- VirusTotal: 4 requests/minute (free tier)
- HaveIBeenPwned: 1.5 second delay between requests (enforced by module)

## License

Educational and demonstration purposes.

A Node.js and Express backend server that integrates with OWASP ZAP for web application vulnerability scanning.

## Features

- **ZAP Integration**: Connects to OWASP ZAP API for automated security scanning
- **Real-time Scanning**: Initiates spider and active scans on target URLs
- **Progress Monitoring**: Polls scan status and retrieves results
- **Comprehensive Reporting**: Returns detailed vulnerability reports with risk levels
- **Error Handling**: Robust error handling with detailed logging

## API Endpoints

### 1. `POST /api/start-scan`

Initiates a new ZAP scan on the specified target URL.

**Request Body:**
```json
{
  "targetUrl": "https://example.com"
}
```

**Response:**
```json
{
  "scanId": "12345",
  "message": "ZAP scan started successfully",
  "spiderScanId": "12345",
  "activeScanId": "67890"
}
```

### 2. `GET /api/scan-status/:scanId`

Checks the status of an ongoing scan and returns results when complete.

**Response (in progress):**
```json
{
  "status": "in-progress",
  "spiderProgress": "75",
  "activeScanProgress": "50",
  "message": "ZAP scan in progress"
}
```

**Response (completed):**
```json
{
  "status": "succeeded",
  "report": {
    "site": [{
      "alerts": [
        {
          "alert": "Cross-site Scripting (Reflected)",
          "url": "https://example.com/search",
          "riskdesc": "High",
          "riskcode": "3",
          "description": "Cross-site scripting vulnerability found",
          "solution": "Sanitize user input"
        }
      ]
    }]
  },
  "message": "ZAP scan completed successfully"
}
```

### 3. `GET /api/test-zap-connection`

Tests the connection to the ZAP API and tries different authentication methods.

**Response:**
```json
{
  "status": "success",
  "message": "ZAP API connection successful",
  "data": {
    "version": "2.14.0"
  }
}
```

### 4. `GET /api/health`

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "message": "ReconWizard Backend Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Configuration

The server uses the following configuration:

- **Port**: 3001 (default, can be set via PORT environment variable)
- **ZAP API Key**: `q1uvd9crju662p4ere2l91cs44` (default, can be set via ZAP_API_KEY environment variable)
- **ZAP API Base URL**: `http://localhost:8080/JSON` (default, can be set via ZAP_API_BASE_URL environment variable)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the server:
   ```bash
   npm start
   ```

3. For development with auto-restart:
   ```bash
   npm run dev
   ```

## ZAP Integration Details

The backend integrates with OWASP ZAP through the following workflow:

1. **URL Access**: Adds the target URL to ZAP's site tree
2. **Spider Scan**: Crawls the website to discover pages and endpoints
3. **Active Scan**: Performs active vulnerability testing on discovered resources
4. **Alert Retrieval**: Fetches and formats vulnerability alerts when scans complete

The API key is passed as a query parameter (`apikey`) to all ZAP API requests.

## Error Handling

The server includes comprehensive error handling:

- **Connection Errors**: Detailed logging of ZAP API connection issues
- **Authentication Errors**: Multiple authentication method testing
- **Scan Errors**: Graceful handling of scan failures
- **Timeout Handling**: Proper cleanup of polling intervals

## Logging

The server provides detailed console logging for:

- ZAP API connection attempts
- Scan initiation and progress
- Error details and debugging information
- Authentication method testing results
