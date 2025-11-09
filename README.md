# 🔍 ReconWizard | AI-Powered Security Reconnaissance Platform

> **Automate Reconnaissance in One Command** - A comprehensive OSINT intelligence gathering and vulnerability assessment platform powered by Google Gemini AI, designed for security professionals, penetration testers, students, and CTF players.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express)](https://expressjs.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![Google Gemini](https://img.shields.io/badge/Gemini-AI-4285F4?logo=google)](https://ai.google.dev/)

## 🎯 What is ReconWizard?

ReconWizard is a **full-stack security reconnaissance platform** that combines multiple OSINT sources, automated vulnerability scanning, and AI-powered assistance into one unified interface. Whether you're conducting penetration tests, bug bounty hunting, or learning cybersecurity, ReconWizard streamlines your workflow with:

- **🤖 AI Assistant** - Chat with Gemini AI for security guidance and best practices
- **🔍 Multi-Source OSINT** - Aggregate intelligence from 4+ sources instantly
- **⚡ Automated Scanning** - OWASP ZAP integration for vulnerability detection
- **📱 Mobile Analysis** - APK/IPA security assessment with MobSF
- **📊 Professional Reports** - Export findings in HTML, JSON, and CSV formats
- **🎨 Modern UI** - Hacker-aesthetic neon green theme with smooth UX

## ✨ Core Features

### 🤖 AI-Powered Assistant
- **Gemini AI Integration** - Real-time security guidance powered by Google's Gemini 1.5 Flash
- **Context-Aware Responses** - Understands OSINT, vulnerability scanning, and penetration testing
- **Interactive Chat Interface** - Ask questions, get explanations, learn security concepts
- **Smart Suggestions** - Quick-access buttons for common security questions

### 🔍 OSINT Intelligence Dashboard
Multi-source intelligence gathering with comprehensive data visualization:

| Source | Capability | API Key | Free Tier |
|--------|-----------|---------|-----------|
| **crt.sh** | Subdomain discovery via Certificate Transparency | ❌ Not required | ✅ Unlimited |
| **Shodan** | Internet-connected device & service scanning | ✅ Required | ✅ 100 scans/month |
| **VirusTotal** | Domain reputation & malware analysis | ✅ Required | ✅ 500 requests/day |
| **HaveIBeenPwned** | Email breach detection | ⚠️ Optional | ✅ With rate limits |

**Enhanced Features:**
- � Real-time statistics dashboards
- 🔄 Multiple view modes (list, table, detailed)
- 🎯 Advanced filtering (active/expired certificates, risk levels)
- 💾 JSON export for all results
- 📈 Vulnerability severity analysis
- 🗺️ Geographic data visualization
- 🔐 SSL certificate inspection
- 📧 Breach timeline analysis

### ⚡ Automated Security Scanning
- **OWASP ZAP Integration** - Industry-standard web application security scanner
  - Spider crawling for endpoint discovery
  - Active vulnerability scanning (XSS, SQLi, CSRF, etc.)
  - Passive security analysis
  - Risk-categorized findings (High, Medium, Low, Info)
  - HTML report generation
- **MobSF Integration** - Mobile app security framework
  - APK/IPA static analysis
  - Hardcoded secrets detection
  - Permission analysis
  - Code quality assessment

### 🎨 Modern User Experience
- **Matrix-Style Theme** - Neon green (#00ff41) hacker aesthetic
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Real-time Updates** - Live progress tracking with loading states
- **Smooth Animations** - Fade-ins, transitions, and micro-interactions
- **Accessibility** - ARIA labels and keyboard navigation
- **Dark Mode** - Easy on the eyes for long reconnaissance sessions

## 🏗️ Project Architecture

```
pbl/
├── frontend/                          # React 18 + TypeScript SPA
│   ├── src/
│   │   ├── components/
│   │   │   ├── OSINTDashboard.tsx    # 🆕 Multi-source OSINT intelligence hub
│   │   │   ├── ReconWizardChatbot.tsx # 🆕 AI assistant with Gemini integration
│   │   │   ├── WebAppVAPTView.tsx    # Web app vulnerability assessment
│   │   │   ├── MobileAppVAPTView.tsx # Mobile app security testing
│   │   │   ├── DashboardView.tsx     # Main control center
│   │   │   ├── ReportsView.tsx       # Scan reports management
│   │   │   ├── NewHero.tsx           # Landing page with AI chat
│   │   │   ├── NewHeader.tsx         # Navigation bar
│   │   │   ├── Features.tsx          # Feature showcase
│   │   │   └── Docs.tsx              # Interactive documentation
│   │   ├── types/
│   │   │   └── index.ts              # TypeScript interfaces (30+)
│   │   ├── App.tsx                   # Main app with React Router
│   │   ├── index.tsx                 # Entry point
│   │   └── index.css                 # Tailwind CSS with custom theme
│   ├── public/
│   │   ├── index.html
│   │   └── assets/                   # Favicons, manifest
│   ├── package.json                  # Dependencies (React, TS, Tailwind)
│   └── tailwind.config.js            # Neon green theme config
│
├── backend/                           # Node.js + Express REST API
│   ├── server.js                     # 🆕 Main server with AI endpoints (1000+ lines)
│   ├── config.js                     # Environment configuration
│   ├── osint-services.js             # 🆕 OSINT integrations (740 lines)
│   ├── .env                          # 🆕 API keys (git-ignored)
│   ├── .env.example                  # Environment template
│   ├── package.json                  # Dependencies (Express, Gemini AI, etc.)
│   ├── test-chatbot.js               # 🆕 AI assistant test suite
│   └── README.md                     # Backend API documentation
│
├── cli-app/                           # 🆕 Command-line version
│   ├── index.js                      # CLI with Commander.js (692 lines)
│   ├── osint-services.js             # Same OSINT logic as backend
│   ├── zap-scanner.js                # ZAP integration for CLI
│   ├── reconwizard.bat               # Windows launcher
│   ├── rw.bat                        # Short alias
│   ├── package.json                  # CLI dependencies
│   ├── .env                          # CLI API keys
│   ├── README.md                     # CLI documentation
│   └── QUICKSTART.md                 # CLI quick start guide
│
├── scripts/
│   ├── setup.bat                     # Windows setup script
│   └── setup.sh                      # Unix setup script
│
├── start-servers.bat                 # Windows: Start both servers
├── start-servers.sh                  # Unix: Start both servers
│
├── Documentation/                     # 🆕 Comprehensive guides
│   ├── AI-INTEGRATION-COMPLETE.md    # Gemini AI setup guide
│   ├── CHATBOT-SETUP-GUIDE.md        # AI assistant configuration
│   ├── CHATBOT-EMBEDDED-UPDATE.md    # UI integration details
│   ├── OSINT_SETUP_GUIDE.md          # OSINT API key setup
│   ├── OSINT_DASHBOARD_SUMMARY.md    # OSINT features overview
│   └── OSINT_VIRUSTOTAL_ENHANCED.md  # VirusTotal integration details
│
└── README.md                         # This file
```

### Technology Stack

**Frontend:**
- ⚛️ React 18.2 with TypeScript 5.x
- 🎨 Tailwind CSS 3.x (custom neon green theme)
- 🧭 React Router v6 (SPA routing)
- 🎭 Lucide React (modern icons)
- 📊 Advanced state management with hooks

**Backend:**
- 🟢 Node.js 18+ with ES Modules
- ⚡ Express 4.x (REST API framework)
- 🤖 Google Generative AI SDK (@google/generative-ai)
- 🔍 OSINT integrations (Shodan, VirusTotal, HaveIBeenPwned)
- 🛡️ OWASP ZAP REST API client
- 📱 MobSF REST API client
- 🔐 CORS, dotenv for security

**CLI Tool:**
- 📟 Commander.js (CLI framework)
- 🎨 Chalk (colored output)
- ⚡ Ora (loading spinners)
- 📊 cli-table3 (ASCII tables)
- 📦 Boxen (terminal boxes)
- 💬 Inquirer (interactive prompts)

## 🚀 Quick Start

### Prerequisites

| Component | Required | Purpose |
|-----------|----------|---------|
| Node.js 18+ | ✅ Yes | Runtime for frontend & backend |
| npm/yarn | ✅ Yes | Package management |
| OWASP ZAP | ⚠️ Optional | Web vulnerability scanning |
| MobSF | ⚠️ Optional | Mobile app analysis |
| API Keys | ⚠️ Optional | Enhanced OSINT features |

### Installation

#### 1️⃣ Clone the Repository
```bash
git clone <repository-url>
cd pbl
```

#### 2️⃣ Install Dependencies

**Frontend:**
```bash
cd frontend
npm install
cd ..
```

**Backend:**
```bash
cd backend
npm install
cd ..
```

**CLI Tool (Optional):**
```bash
cd cli-app
npm install
cd ..
```

#### 3️⃣ Configure API Keys (Optional)

```bash
cd backend
copy .env.example .env  # Windows
# or
cp .env.example .env    # macOS/Linux
```

Edit `backend/.env` and add your API keys:
```env
# Google Gemini AI (for chatbot)
GOOGLE_AI_API_KEY=your_gemini_api_key_here

# OSINT Sources
SHODAN_API_KEY=your_shodan_key_here
VIRUSTOTAL_API_KEY=your_virustotal_key_here
HIBP_API_KEY=your_hibp_key_here  # Optional

# Security Scanners
ZAP_HOST=localhost
ZAP_PORT=8080
ZAP_KEY=your_zap_api_key_here

MOBSF_HOST=localhost
MOBSF_PORT=8000
MOBSF_API_KEY=your_mobsf_key_here
```

**Where to Get API Keys:**
- 🤖 **Gemini AI**: https://makersuite.google.com/app/apikey (Free)
- 🛰️ **Shodan**: https://account.shodan.io/ (Free tier: 100 scans/month)
- 🛡️ **VirusTotal**: https://www.virustotal.com/gui/my-apikey (Free tier: 500/day)
- 📧 **HaveIBeenPwned**: https://haveibeenpwned.com/API/Key (Optional, $3.50/month)

### Running the Application

#### 🪟 Windows (Easiest)
```bash
start-servers.bat
```

#### 🍎 macOS/Linux
```bash
chmod +x start-servers.sh
./start-servers.sh
```

#### 🔧 Manual Start (Two Terminals)

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# Server runs on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
# App opens at http://localhost:3000
```

### 🎯 First Steps

1. **Open Browser**: Navigate to `http://localhost:3000`
2. **Try OSINT**: Click "OSINT" in navbar → Enter `google.com` → See instant results (no API key needed!)
3. **Chat with AI**: Scroll down on home page → Ask "What is OSINT?" in the chat
4. **Run a Scan**: Go to "Web App VAPT" → Enter target URL → Start scan (requires ZAP)

### 📟 CLI Tool Usage

```bash
cd cli-app

# Windows
rw.bat subdomains google.com
rw.bat interactive

# macOS/Linux
./reconwizard subdomains google.com
./reconwizard interactive
```

See `cli-app/README.md` for full CLI documentation.

## � API Endpoints

### Backend REST API (`http://localhost:3001`)

#### 🤖 AI Assistant Endpoints
```http
POST /api/chat
Content-Type: application/json

{
  "message": "What is OSINT?"
}

Response:
{
  "status": "success",
  "data": {
    "response": "OSINT (Open Source Intelligence) is...",
    "model": "gemini-1.5-flash",
    "query": "What is OSINT?"
  },
  "timestamp": "2025-11-09T10:30:00.000Z"
}
```

#### 🔍 OSINT Endpoints

**Certificate Transparency (crt.sh)**
```http
POST /api/osint/crtsh
Body: { "domain": "example.com" }
Returns: Subdomains, certificates, statistics
```

**Shodan IP Scanning**
```http
POST /api/osint/shodan
Body: { "ip": "8.8.8.8" }
Returns: Open ports, services, vulnerabilities, location
```

**VirusTotal Domain Analysis**
```http
POST /api/osint/virustotal
Body: { "domain": "example.com" }
Returns: Reputation, WHOIS, DNS, SSL, detections
```

**HaveIBeenPwned Breach Check**
```http
POST /api/osint/hibp
Body: { "email": "test@example.com" }
Returns: Breaches, compromised data, timeline
```

**Comprehensive OSINT Scan**
```http
POST /api/osint/scan
Body: { 
  "target": {
    "domain": "example.com",
    "ip": "8.8.8.8",
    "email": "test@example.com"
  }
}
Returns: Aggregated results from all sources
```

#### ⚡ Security Scanning Endpoints

**ZAP Web Application Scan**
```http
POST /api/zap/scan
Body: { "target": "http://example.com" }
Returns: { "scanId": "uuid" }

GET /api/zap/status/:scanId
Returns: Progress and results
```

**MobSF Mobile App Analysis**
```http
POST /api/mobsf/scan
Body: FormData with APK/IPA file
Returns: Security findings, permissions, code issues
```

#### 📊 Reports & Status
```http
GET /api/health
Returns: System health status

GET /api/zap/report/:scanId
Returns: HTML report

GET /api/scans
Returns: List of all scans
```

### Frontend Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | NewHero | Landing page with AI assistant |
| `/features` | Features | Platform capabilities showcase |
| `/docs` | Docs | Interactive documentation |
| `/web` | WebAppVAPTView | Web vulnerability assessment |
| `/mobile` | MobileAppVAPTView | Mobile app security testing |
| `/osint` | OSINTDashboard | OSINT intelligence gathering |
| `/dashboard` | DashboardView | Main control center |
| `/reports` | ReportsView | Scan reports management |

## 👥 Who Benefits from ReconWizard?

### � Students & Learners
- **Cybersecurity Students**: Learn OSINT, vulnerability scanning, and penetration testing
- **Computer Science Students**: Study full-stack development with real-world security tools
- **Self-Taught Learners**: Interactive AI assistant to answer security questions
- **Certification Prep**: Practice for CEH, OSCP, PNPT certifications

**What You'll Learn:**
- OSINT techniques and methodology
- Web application security testing
- API integration and REST design
- React + TypeScript development
- Security tool automation

### 🔒 Security Professionals
- **Penetration Testers**: Automate reconnaissance phase
- **Bug Bounty Hunters**: Quick subdomain discovery and attack surface mapping
- **Security Consultants**: Generate professional client reports
- **SOC Analysts**: Threat intelligence gathering
- **Red Teamers**: Initial footprinting and enumeration

**Time Savings:**
- Manual OSINT: 2-4 hours → **ReconWizard: 5 minutes**
- Multiple tools/tabs → **Single dashboard**
- Report compilation → **Instant JSON/HTML export**

### 🏆 CTF Players & Competitors
- **Quick Recon**: Fast subdomain and service discovery
- **Challenge Solving**: AI assistant for hints and methodology
- **Team Collaboration**: Shareable JSON reports
- **Practice**: Safe environment to test OSINT skills

### 💼 Organizations & Teams
- **Security Teams**: Centralized intelligence gathering platform
- **Development Teams**: Pre-deployment security checks
- **Educational Institutions**: Teaching tool for cybersecurity courses
- **Research Labs**: Data collection for security research

### 🚀 Why Choose ReconWizard?

| Feature | Manual Process | ReconWizard |
|---------|---------------|-------------|
| **Subdomain Discovery** | 30-60 min | ✅ 30 seconds |
| **Multiple OSINT Sources** | Open 5+ websites | ✅ One dashboard |
| **Vulnerability Scanning** | Install & configure ZAP | ✅ Pre-integrated |
| **Report Generation** | Manual compilation | ✅ Auto-export |
| **Learning Curve** | Steep | ✅ AI assistant helps |
| **Cost** | Multiple paid tools | ✅ Free (most features) |

## 🎯 Use Cases

### 1️⃣ Bug Bounty Reconnaissance
```bash
# Discover subdomains
→ OSINT Dashboard → Enter target.com → Get 100+ subdomains

# Check for exposed services  
→ Shodan scan each IP → Find vulnerable versions

# Scan for vulnerabilities
→ Web App VAPT → Run ZAP scan → Export findings
```

### 2️⃣ Penetration Testing
```bash
# Phase 1: Information Gathering
→ VirusTotal → WHOIS data, DNS records
→ crt.sh → Certificate transparency logs
→ HaveIBeenPwned → Check client emails

# Phase 2: Active Scanning
→ ZAP → Spider + Active scan
→ Export HTML report for client
```

### 3️⃣ Security Research
```bash
# Collect data
→ OSINT scan multiple domains
→ Export all to JSON
→ Analyze patterns in external tools
```

### 4️⃣ Learning & Practice
```bash
# Ask AI assistant:
"What is subdomain takeover?"
"How do I find SQL injection?"
"Explain OWASP Top 10"

# Practice on legal targets:
→ Run scans on testphp.vulnweb.com
→ Experiment with OSINT features
```

## �️ Navigation

- **Home** (`/`) - Landing page and overview
- **Features** (`/features`) - Platform capabilities
- **WebAppRecon** (`/web`) - Web application reconnaissance
- **OSINT** (`/osint`) - 🆕 Intelligence gathering dashboard
- **Docs** (`/docs`) - Complete documentation
- **Reports** (`/reports`) - Scan reports and downloads

## �📖 Documentation

### Main Documentation
Visit the `/docs` route in the application for comprehensive documentation including:
- Quick start guide
- Module explanations
- API reference
- FAQ and troubleshooting

### OSINT Documentation
- **[OSINT_SETUP_GUIDE.md](OSINT_SETUP_GUIDE.md)** - Complete API key setup guide
- **[OSINT_DASHBOARD_SUMMARY.md](OSINT_DASHBOARD_SUMMARY.md)** - Feature summary and quick reference
- **[backend/README.md](backend/README.md)** - Backend API documentation

## 🔧 Troubleshooting

### Common Issues & Solutions

#### ❌ "Cannot connect to backend"
**Problem**: Frontend can't reach API  
**Solution:**
```bash
# Check if backend is running
netstat -ano | findstr :3001  # Windows
lsof -i :3001                 # macOS/Linux

# Restart backend
cd backend
npm start
```

#### ❌ "Gemini AI error: 404 Not Found"
**Problem**: Invalid model name or API key  
**Solution:**
```bash
# Check .env file
cd backend
type .env  # Windows
cat .env   # macOS/Linux

# Verify key at: https://makersuite.google.com/app/apikey
# Model should be: gemini-1.5-flash (not gemini-pro)
```

#### ❌ "OSINT query failed"
**Problem**: API key missing or invalid  
**Solution:**
```bash
# Verify API keys in backend/.env
SHODAN_API_KEY=...
VIRUSTOTAL_API_KEY=...

# Test keys:
# Shodan: https://account.shodan.io/
# VirusTotal: https://www.virustotal.com/gui/my-apikey
```

#### ❌ "ZAP scan not starting"
**Problem**: ZAP not running or misconfigured  
**Solution:**
```bash
# Start ZAP in daemon mode
zap.bat -daemon -host 0.0.0.0 -port 8080 -config api.key=your_key

# Or use ZAP GUI and configure in backend/.env
ZAP_HOST=localhost
ZAP_PORT=8080
ZAP_KEY=your_actual_key
```

#### ❌ "Module not found" errors
**Problem**: Dependencies not installed  
**Solution:**
```bash
# Reinstall all dependencies
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
cd cli-app && npm install && cd ..
```

#### ❌ Port already in use
**Problem**: Port 3000 or 3001 occupied  
**Solution:**
```bash
# Find process using port
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # macOS/Linux

# Kill process or change port
```

### Performance Optimization

**Slow OSINT queries?**
- ✅ Check internet connection
- ✅ VirusTotal free tier: 4 req/min limit
- ✅ Shodan free tier: 1 req/sec limit
- ✅ Use filters to reduce data volume

**High memory usage?**
- ✅ ZAP scans are memory-intensive
- ✅ Close unused browser tabs
- ✅ Limit concurrent scans

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### Areas for Contribution

- 🔍 **New OSINT Sources**: Integrate additional intelligence APIs
- 🛡️ **Security Features**: Add new scanning modules or checks
- 🎨 **UI/UX**: Improve design, add animations, enhance accessibility
- 📝 **Documentation**: Write guides, tutorials, or improve existing docs
- 🐛 **Bug Fixes**: Fix issues or improve error handling
- 🧪 **Testing**: Add unit tests, integration tests, or E2E tests
- 🌐 **Internationalization**: Translate UI to other languages

### Development Setup

```bash
# Fork and clone the repository
git clone <your-fork-url>
cd pbl

# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and test thoroughly

# Commit with clear messages
git commit -m "feat: add new OSINT source for DNS records"

# Push and create PR
git push origin feature/your-feature-name
```

### Code Style

- ✅ Use TypeScript for frontend
- ✅ Follow existing code patterns
- ✅ Comment complex logic
- ✅ Update documentation
- ✅ Add types for new features

## ⚖️ Legal & Ethics

### ⚠️ Important Disclaimers

**This tool is for:**
- ✅ Legal security assessments with authorization
- ✅ Bug bounty programs (following program rules)
- ✅ Educational purposes and learning
- ✅ Authorized penetration tests
- ✅ Research on owned infrastructure

**Do NOT use for:**
- ❌ Unauthorized scanning or hacking
- ❌ Illegal activities
- ❌ Harassment or stalking
- ❌ Violating terms of service
- ❌ Accessing systems without permission

### Responsible Use Guidelines

1. **Get Permission**: Always obtain written authorization before testing
2. **Respect Boundaries**: Only scan targets you own or have permission to test
3. **Follow Laws**: Comply with local laws (CFAA, Computer Misuse Act, etc.)
4. **Bug Bounties**: Follow program rules and responsible disclosure
5. **Rate Limits**: Respect API terms of service

### Legal Notice

**Users are solely responsible for how they use this tool.** The developers assume no liability for misuse or damage. By using ReconWizard, you agree to use it only for legal and ethical purposes with proper authorization.

## � License

This project is licensed under the **MIT License**.

**Educational Purpose**: Created to teach cybersecurity concepts, OSINT methodology, full-stack development, and security tool automation.

## 🙏 Acknowledgments

**Open Source Projects:**
- React, TypeScript, Tailwind CSS
- Express, Node.js
- OWASP ZAP, MobSF
- Google Generative AI
- Commander.js, Chalk, Ora

**OSINT Data Sources:**
- crt.sh (Certificate Transparency)
- Shodan.io
- VirusTotal
- HaveIBeenPwned

**Inspiration:**
- Reconnaissance frameworks (Recon-ng, theHarvester, Amass)
- Bug bounty methodologies
- Security community best practices

## 🗺️ Roadmap

### ✅ Completed (v1.0)
- ✅ Multi-source OSINT dashboard
- ✅ Google Gemini AI chatbot
- ✅ OWASP ZAP & MobSF integration
- ✅ CLI tool with interactive mode
- ✅ Professional reports
- ✅ Responsive neon green UI

### 🚧 In Progress (v1.1)
- [ ] User authentication & accounts
- [ ] Scan history & database persistence
- [ ] Custom scan profiles
- [ ] Email notifications
- [ ] Theme toggle

### 🔮 Future Plans (v2.0)
- [ ] Docker containerization
- [ ] Multi-user collaboration
- [ ] Advanced filtering & search
- [ ] Custom OSINT plugins
- [ ] ML threat detection
- [ ] Scheduled scans
- [ ] Webhook integrations

---

<div align="center">

### ⭐ Star this repo if you find it useful!

**Made with ❤️ by security enthusiasts, for security enthusiasts**

**ReconWizard** - *Automate Reconnaissance, Focus on Exploitation*

</div>
