# ReconWizard CLI - Windows Usage Guide

## ✅ Problem Solved!

You were getting "unknown command node" because Node.js wasn't in your CMD path. We've created Windows batch files that automatically find Node.js for you!

## 🚀 How to Use (Windows CMD)

### Three Easy Commands Available:

1. **`reconwizard.bat`** - Full name
2. **`rw.bat`** - Short alias (recommended)
3. **`recon.bat`** - Alternative alias

All work exactly the same way!

## 📝 Quick Examples

### Basic Usage
```cmd
cd d:\TheLobe\Projects\pbl\cli-app

rw.bat --help
rw.bat subdomains example.com
rw.bat interactive
```

### OSINT Commands
```cmd
REM Subdomain discovery (free, no API key needed)
rw.bat subdomains google.com

REM Save to file
rw.bat subdomains google.com -o results.json

REM Filter results
rw.bat subdomains google.com --active-only

REM Shodan scan (requires API key)
rw.bat shodan 8.8.8.8

REM VirusTotal check (requires API key)
rw.bat vt example.com

REM Email breach check
rw.bat hibp test@example.com
```

### ZAP Security Scanner
```cmd
REM Check if ZAP is running
rw.bat zap-status

REM Full security scan
rw.bat zap-scan http://testphp.vulnweb.com -o scan-results.json
```

### Interactive Mode (Easiest!)
```cmd
rw.bat interactive
```

This launches a menu where you can:
- Choose scan type (OSINT or ZAP)
- Enter target (domain, IP, URL, email)
- Select specific service (Shodan, VirusTotal, etc.)
- Save results automatically

## 🎨 What You'll See

### Beautiful Output:
- 🟢 **Green** text = Success, active
- 🔴 **Red** text = Errors, vulnerabilities
- 🟡 **Yellow** text = Warnings
- 🔵 **Blue** text = Information

### ASCII Art Banner:
```
╦═╗╔═╗╔═╗╔═╗╔╗╔  ╦ ╦╦╔═╗╔═╗╦═╗╔╦╗
╠╦╝║╣ ║  ║ ║║║║  ║║║║╔═╝╠═╣╠╦╝ ║║
╩╚═╚═╝╚═╝╚═╝╝╚╝  ╚╩╝╩╚═╝╩ ╩╩╚══╩╝
```

### Loading Spinners:
```
⠋ Querying crt.sh for subdomains...
```

### Data Tables:
```
┌──────────────────┬─────────┬───────┐
│ Subdomain        │ Status  │ Certs │
├──────────────────┼─────────┼───────┤
│ www.example.com  │ ✓ Active│ 12    │
└──────────────────┴─────────┴───────┘
```

### Summary Boxes:
```
╭─────────────────────────────╮
│  Total Subdomains: 189      │
│  Active Certificates: 120   │
╰─────────────────────────────╯
```

## 📁 Files Created

In your `cli-app` folder:
- `reconwizard.bat` - Main launcher
- `rw.bat` - Short alias
- `recon.bat` - Alternative alias
- `create-launchers.bat` - Helper script (already run)

## 🔧 How It Works

The batch files automatically:
1. Find Node.js at `C:\Program Files\nodejs\node.exe`
2. Run `index.js` with your commands
3. Pass all arguments to the CLI app

You never need to type `node` or the full path!

## 💡 Pro Tips

### 1. Use the Short Alias
Instead of:
```cmd
reconwizard.bat subdomains example.com
```

Use:
```cmd
rw.bat subdomains example.com
```

### 2. Chain Commands
```cmd
rw.bat subdomains example.com -o subs.json
rw.bat vt example.com -o vt.json
```

### 3. Save All Results
Always use `-o filename.json`:
```cmd
rw.bat subdomains microsoft.com -o microsoft-subs.json
```

### 4. Start with Interactive Mode
If you're unsure what to do:
```cmd
rw.bat interactive
```

## ❌ Common Mistakes

### ❌ DON'T DO THIS:
```cmd
node index.js subdomains example.com  ← Won't work in CMD
node rw.bat subdomains example.com    ← Wrong
rw subdomains example.com             ← Missing .bat extension
```

### ✅ DO THIS:
```cmd
rw.bat subdomains example.com         ← Correct!
reconwizard.bat subdomains example.com ← Also correct!
recon.bat subdomains example.com      ← Also works!
```

## 🎯 Test Your Setup

Run this to verify everything works:

```cmd
cd d:\TheLobe\Projects\pbl\cli-app
rw.bat --help
```

You should see the ASCII banner and command list.

Then try:
```cmd
rw.bat subdomains example.com
```

You should see:
- Beautiful ASCII banner
- Loading spinner
- Statistics box
- Table with subdomains

## 🔑 API Keys

Your API keys are already configured in `.env`:
- ✅ Shodan API Key
- ✅ VirusTotal API Key
- ⚠️ ZAP API Key (add if you want to use ZAP scanner)

## 🆘 Troubleshooting

### If you see "reconwizard is not recognized":
- Make sure you're in the `cli-app` directory
- Use `.bat` extension: `rw.bat` not just `rw`

### If you see "Node.js not found":
- Verify Node.js is installed: `"C:\Program Files\nodejs\node.exe" --version`
- Edit the batch files if Node.js is in a different location

### If you see "Cannot find module":
- Make sure you ran `npm install` in the cli-app folder
- Check that `node_modules` folder exists

## 📖 Full Documentation

See `README.md` for:
- Complete API reference
- All command options
- API key setup guides
- Advanced features

## 🎉 Success!

You can now use the CLI from Windows CMD! Try:
```cmd
rw.bat interactive
```

Enjoy your OSINT and security scanning tool! 🔍🛡️
