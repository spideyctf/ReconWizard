# 🚀 OSINT Dashboard - Quick Reference Guide

## 🎯 What's Enhanced?

### ✅ **crt.sh** - Certificate Transparency
- **6 statistics panels** | **2 view modes** | **3 filters**
- View: Subdomains with cert history OR detailed certificates
- Filter: Active only, Expired only, Search

### ✅ **Shodan** - Infrastructure Scanner  
- **5 statistics panels** | **3 view modes** | **2 filters**
- View: Overview, Services, or Vulnerabilities
- Filter: Port number, Service name

### ✅ **VirusTotal** - Domain Intelligence
- **4 statistics panels** | **4 view modes** | **3 filters**
- View: Overview, Detections, DNS Records, or WHOIS & SSL
- Filter: Vendor search, DNS record type, Category search

---

## 🎨 Color Guide

| Color | Meaning | Used For |
|-------|---------|----------|
| 🟢 **Neon Green** (#00ff41) | Active, Success, Primary | Headers, active certs, safe domains |
| 🔴 **Red** (#EF4444) | Critical, Malicious | Expired certs, CVEs ≥9.0, malicious domains |
| 🟠 **Orange** (#FB923C) | High Severity | CVEs 7.0-8.9 |
| 🟡 **Yellow** (#FACC15) | Medium, Suspicious | CVEs 4.0-6.9, suspicious domains |
| 🔵 **Blue** (#3B82F6) | Info, Low | CVEs <4.0, DNS, SSL |
| 🟣 **Purple** (#A855F7) | Categories, Tech | Technology tags, categories |

---

## ⌨️ Keyboard Tips

- **Enter Key**: Submit query in all input fields
- **Tab**: Navigate between filters
- **Escape**: Clear search/filters (if implemented)

---

## 📊 Example Queries

### crt.sh (Subdomains)
```
google.com      → 100+ subdomains
github.com      → Active certificates  
microsoft.com   → Large enterprise infrastructure
```

### Shodan (IP Scanning)
```
8.8.8.8         → Google DNS (clean)
1.1.1.1         → Cloudflare DNS
45.33.32.156    → Example web server
```

### VirusTotal (Domain Analysis)
```
microsoft.com   → Clean, high reputation
google.com      → Popular, many categories
github.com      → Developer infrastructure
```

---

## 🔧 Quick Troubleshooting

| Issue | Solution |
|-------|----------|
| "API key required" | Add key to `backend/.env` |
| No results | Check domain/IP format |
| Slow loading | Normal for comprehensive scans |
| Compile errors | Check TypeScript interfaces match backend |
| Server not starting | Run `.\start-servers.bat` from project root |

---

## 📁 File Locations

```
backend/.env                          → API keys (don't commit!)
backend/osint-services.js            → Enhanced OSINT queries
frontend/src/components/OSINTDashboard.tsx → Enhanced UI

OSINT_SETUP_GUIDE.md                 → Setup instructions
OSINT_ENHANCED_FEATURES.md           → crt.sh details
OSINT_VIRUSTOTAL_ENHANCED.md         → VirusTotal details  
OSINT_COMPLETE_SUMMARY.md            → Full overview
```

---

## 🌟 Best Features

1. **Statistics at a Glance**: See key metrics instantly
2. **Multiple View Modes**: Deep-dive into specific data types
3. **Real-time Filtering**: Narrow results as you type
4. **Color-Coded Status**: Instant visual threat assessment
5. **External Links**: Jump to source data (crt.sh, NVD, etc.)
6. **Professional UI**: Neon green matrix theme
7. **Type Safety**: Full TypeScript for reliability
8. **Comprehensive Data**: 50-100+ data points per query

---

## 🎯 Getting Started (30 seconds)

1. **Open**: `http://localhost:3000`
2. **Click**: Any OSINT tab (crt.sh, Shodan, VirusTotal)
3. **Enter**: Domain, IP, or email
4. **Explore**: Statistics → View modes → Filters

**That's it!** You're now running professional-grade OSINT! 🚀

---

## 📞 Quick Links

- **Backend**: `http://localhost:3001`
- **Frontend**: `http://localhost:3000`
- **API Docs**: See individual enhancement docs
- **Setup**: `OSINT_SETUP_GUIDE.md`

---

**Last Updated**: November 2024 | **Version**: 2.0 Enhanced
