# ReconWizard OSINT Setup Guide

## Overview

ReconWizard now includes a comprehensive OSINT (Open Source Intelligence) Dashboard that integrates with multiple intelligence sources to provide reconnaissance capabilities. This guide will help you set up the required API keys.

## 🚀 Quick Start

The OSINT Dashboard has **4 intelligence sources**:

1. **crt.sh (Certificate Transparency)** - ✅ Always Available (No API key needed)
2. **Shodan** - ⚠️ Requires API Key
3. **VirusTotal** - ⚠️ Requires API Key
4. **HaveIBeenPwned** - ⚡ Optional API Key (recommended)

## 📋 What API Keys Do You Need?

### Minimum Setup (Free)
You can start using the OSINT Dashboard immediately with **no API keys** required:
- ✅ **crt.sh** works out of the box for subdomain discovery

### Recommended Setup (Free Tiers Available)
For full functionality, you'll need these **3 API keys**:

---

## 🔑 API Key Setup Instructions

### 1. Shodan API Key (REQUIRED for IP/Device Scanning)

**What it does:** Scans IP addresses for open ports, services, and vulnerabilities

**Free Tier:** 100 scan credits/month

**How to get it:**
1. Go to https://account.shodan.io/register
2. Create a free account
3. Navigate to https://account.shodan.io/
4. Copy your API key from the account page

**Environment Variable:**
```env
SHODAN_API_KEY=your_shodan_key_here
```

---

### 2. VirusTotal API Key (REQUIRED for Domain Reputation)

**What it does:** Checks domain reputation and security analysis across 70+ antivirus engines

**Free Tier:** 4 requests per minute, 500 requests per day

**How to get it:**
1. Go to https://www.virustotal.com/gui/join-us
2. Create a free account
3. Navigate to https://www.virustotal.com/gui/user/[your-username]/apikey
4. Copy your API key

**Environment Variable:**
```env
VIRUSTOTAL_API_KEY=your_virustotal_key_here
```

---

### 3. HaveIBeenPwned API Key (OPTIONAL but Recommended)

**What it does:** Checks if email addresses have been compromised in data breaches

**Cost:** $3.50 USD per month (or use without API key with rate limits)

**How to get it:**
1. Go to https://haveibeenpwned.com/API/Key
2. Purchase an API key ($3.50/month)
3. You'll receive the key via email

**Environment Variable:**
```env
HIBP_API_KEY=your_hibp_key_here
```

**Note:** HaveIBeenPwned works without an API key but with strict rate limits. The API key is recommended for production use.

---

## 🛠️ Installation Steps

### Step 1: Navigate to Backend Directory
```bash
cd backend
```

### Step 2: Create .env File
If you don't have a `.env` file yet, copy from the example:
```bash
copy .env.example .env
```

### Step 3: Edit .env File
Open `backend/.env` in your text editor and add your API keys:

```env
# OSINT API Keys
SHODAN_API_KEY=your_actual_shodan_key_here
VIRUSTOTAL_API_KEY=your_actual_virustotal_key_here
HIBP_API_KEY=your_actual_hibp_key_here
```

### Step 4: Restart the Backend Server
The backend server needs to be restarted to load the new API keys:

```bash
# Stop the current server (Ctrl+C)
# Then start it again
npm start
```

### Step 5: Verify Configuration
1. Start the frontend and backend servers
2. Navigate to http://localhost:3000/osint
3. Check the status indicators at the top of the page:
   - 🟢 Green checkmark = API configured and working
   - 🔴 Red X = API not configured

---

## 💰 Cost Summary

| Service | Cost | Free Tier Limits |
|---------|------|------------------|
| **crt.sh** | FREE | Unlimited |
| **Shodan** | FREE | 100 scans/month |
| **VirusTotal** | FREE | 4 requests/min, 500/day |
| **HaveIBeenPwned** | $3.50/month | Can use without key (limited) |

**Total Monthly Cost:** $0 - $3.50 USD depending on your needs

---

## 🎯 Which API Keys Should I Get?

### For Learning/Testing (FREE)
Get these 2 free API keys:
- ✅ Shodan (free tier)
- ✅ VirusTotal (free tier)

This gives you access to:
- Subdomain discovery (crt.sh)
- IP/device scanning (Shodan)
- Domain reputation checking (VirusTotal)
- Basic breach checking (HaveIBeenPwned without key)

### For Production Use ($3.50/month)
Add the HaveIBeenPwned API key for:
- Higher rate limits on breach checking
- More reliable email verification
- Production-grade breach detection

---

## 🔒 Security Best Practices

1. **Never commit your .env file to git** - It's already in .gitignore
2. **Keep your API keys private** - Don't share them publicly
3. **Rotate keys regularly** - Most services allow generating new keys
4. **Use environment variables** - Never hardcode API keys in your code
5. **Monitor usage** - Check your API dashboards for unexpected usage

---

## 🧪 Testing Your Setup

After adding your API keys, test each service:

### Test crt.sh (No API key needed)
1. Go to http://localhost:3000/osint
2. Click "Subdomain Discovery" tab
3. Enter a domain (e.g., `google.com`)
4. Click "Search"
5. You should see a list of subdomains

### Test Shodan
1. Click "Shodan Scan" tab
2. Enter an IP address (e.g., `8.8.8.8`)
3. Click "Scan"
4. You should see device information, open ports, etc.

### Test VirusTotal
1. Click "VirusTotal Check" tab
2. Enter a domain (e.g., `google.com`)
3. Click "Check"
4. You should see reputation scores

### Test HaveIBeenPwned
1. Click "Breach Check" tab
2. Enter an email address
3. Click "Check"
4. You should see breach status

### Test Comprehensive Scan
1. Click "Comprehensive Scan" tab
2. Enter domain, IP, and email
3. Click "Start Comprehensive Scan"
4. All enabled sources will run simultaneously

---

## ❓ Troubleshooting

### "API key not configured" Error
- Make sure you created the `.env` file in the `backend` directory
- Check that the API key variable names match exactly (case-sensitive)
- Restart the backend server after adding keys

### "Rate limit exceeded" Error
- **Shodan:** 1 request per second maximum
- **VirusTotal:** 4 requests per minute on free tier
- **HaveIBeenPwned:** 1.5 second delay between requests
- Wait a moment and try again

### crt.sh Timeout
- crt.sh is a free service and can be slow sometimes
- Try again in a few moments
- The service might be under heavy load

### Connection Refused
- Make sure the backend server is running on port 3001
- Check that you're accessing the frontend on the correct port (3000)
- Verify CORS is properly configured

---

## 📚 Additional Resources

- [Shodan Documentation](https://developer.shodan.io/)
- [VirusTotal API Documentation](https://developers.virustotal.com/reference/overview)
- [HaveIBeenPwned API Documentation](https://haveibeenpwned.com/API/v3)
- [Certificate Transparency Logs](https://certificate.transparency.dev/)

---

## 🎓 Learning More

### Understanding OSINT
- OSINT (Open Source Intelligence) is the collection and analysis of publicly available information
- Used for reconnaissance, security research, and threat intelligence
- Legal and ethical when used responsibly

### Use Cases
- **Security Auditing:** Discover your organization's attack surface
- **Penetration Testing:** Gather information during authorized testing
- **Threat Intelligence:** Monitor for compromised credentials
- **Domain Research:** Understand domain infrastructure and reputation

---

## ✅ Summary Checklist

Before you start, make sure you have:

- [ ] Created backend/.env file
- [ ] Added SHODAN_API_KEY to .env
- [ ] Added VIRUSTOTAL_API_KEY to .env
- [ ] (Optional) Added HIBP_API_KEY to .env
- [ ] Restarted the backend server
- [ ] Verified status indicators are green on /osint page
- [ ] Tested at least one query from each enabled source

---

**Need Help?** Check the backend README.md for API endpoint documentation and response formats.

**Ready to Go?** Navigate to http://localhost:3000/osint and start your reconnaissance! 🎯
