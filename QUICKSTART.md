# Mr.Doc Quick Start Guide

## 🚀 Installation & Setup

### Prerequisites
1. **Node.js 18+** - Download from [nodejs.org](https://nodejs.org)
2. **Windows 10/11** - Required for Windows-specific features
3. **Administrator privileges** - Required for system monitoring

### Step 1: Install Dependencies
```bash
# Navigate to the project directory
cd "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

# Install main dependencies
npm install

# Install UI dependencies
cd ui
npm install
cd ..
```

### Step 2: Run in Development Mode
```bash
# This runs both Electron and React in development mode
npm run dev
```

## 🎮 How It Works

### Architecture Overview
```
Mr.Doc
├── Electron Main Process (Backend)
│   ├── Diagnostic Engine
│   ├── Module Manager
│   │   ├── Hardware Module (CPU, GPU, RAM monitoring)
│   │   ├── Legion Module (Performance modes, fan control)
│   │   ├── Gaming Module (Game optimization, DLSS)
│   │   ├── Development Module (IDE detection)
│   │   └── AI Module (Framework detection, LLM support)
│   └── Data Collectors (WMI, NVIDIA-smi, PowerShell)
│
└── React UI (Frontend)
    ├── Dashboard (Real-time metrics)
    ├── Gaming Panel (Game profiles)
    ├── Legion Control (Performance modes)
    └── Settings (Configuration)
```

### System Tray
- **Double-click** - Opens main dashboard
- **Right-click** - Quick access menu
  - Performance modes (Quiet/Balanced/Performance)
  - Open Dashboard
  - Settings
  - Exit

## 🖥️ Using Mr.Doc

### 1. Dashboard
When you first launch Mr.Doc, you'll see:
- **CPU Usage** - Real-time CPU load and temperature
- **GPU Metrics** - RTX 4090 utilization and temperature
- **Memory Usage** - RAM utilization
- **Storage Health** - NVMe drive status

### 2. Legion Controls
Click the "Legion" tab to access:
- **Performance Mode Switch**
  - Quiet: Low fan speed, reduced performance
  - Balanced: Default mode
  - Performance: Maximum cooling and performance
- **Fan Control** - Custom fan curves
- **Battery Mode** - Conservation mode for battery health

### 3. Gaming Optimization
The "Gaming" tab shows:
- **Detected Games** - Automatically scans Steam, Epic, etc.
- **Game Profiles** - Per-game optimization settings
- **DLSS 3 Status** - Frame Generation toggle
- **Real-time FPS** - Performance monitoring overlay

### 4. Development Tools
The "Development" section displays:
- **Installed IDEs** - VS Code, Visual Studio, etc.
- **Frameworks** - Python, Node.js, .NET versions
- **Build Performance** - Optimization recommendations

### 5. AI/ML Features
The "AI" panel includes:
- **Framework Status** - PyTorch, TensorFlow detection
- **Local LLMs** - Detected models and sizes
- **GPU Optimization** - Tensor Core utilization
- **Memory Management** - VRAM optimization tips

## 🧪 Testing Features

### Test 1: Basic System Monitoring
1. Open Task Manager alongside Mr.Doc
2. Compare CPU/GPU readings
3. Run a stress test (like Prime95)
4. Watch real-time updates in Mr.Doc

### Test 2: Legion Performance Modes
1. Click Legion tab
2. Switch to "Performance" mode
3. You should hear fans speed up
4. Switch to "Quiet" mode
5. Fans should slow down

### Test 3: Gaming Detection
1. Make sure you have Steam/Epic games installed
2. Click Gaming tab
3. Click "Scan for Games"
4. Your games should appear in the list

### Test 4: Temperature Monitoring
1. Run a demanding application
2. Watch temperature gauges
3. Check if thermal warnings appear
4. Verify fan response

## 🛠️ Troubleshooting

### App Won't Start
```bash
# Check for errors
npm run dev

# If port 3000 is busy (React dev server)
# Kill the process using the port
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Missing Administrator Rights
1. Right-click Mr.Doc
2. Select "Run as Administrator"
3. Required for WMI access and performance controls

### Can't See GPU Info
```bash
# Test NVIDIA-smi
nvidia-smi

# If not found, update NVIDIA drivers
```

### Legion Features Not Working
1. Update Lenovo drivers
2. Disable Lenovo Vantage (if running)
3. Check BIOS for Legion features

## 📊 Understanding the Data

### CPU Metrics
- **Usage %** - Current CPU utilization
- **Temperature** - In Celsius
- **P-Cores/E-Cores** - Intel 14th gen specific
- **Clock Speed** - Current frequency

### GPU Metrics  
- **Utilization** - GPU core usage
- **VRAM** - Memory usage (16GB total)
- **Temperature** - GPU hotspot temp
- **Power** - Wattage consumption

### Performance Profiles
- **Gaming** - Max GPU, balanced CPU
- **Productivity** - Balanced all around
- **Creative** - Max CPU for rendering
- **AI** - Max GPU, tensor cores

## 🚦 Status Indicators

- 🟢 **Green** - Healthy, optimal performance
- 🟡 **Yellow** - Warning, needs attention
- 🔴 **Red** - Critical, immediate action needed
- 🔵 **Blue** - Information only

## 📁 File Locations

- **Config**: `C:\1) FAXAS\CODING PROJECTS\Mr.Doc\config\app.config.json`
- **Logs**: `C:\1) FAXAS\CODING PROJECTS\Mr.Doc\logs\`
- **Game Profiles**: `%APPDATA%\MrDoc\profiles\`

## 🎯 Quick Actions

### Optimize for Gaming
1. Open Mr.Doc
2. Gaming tab → Select game
3. Click "Optimize"
4. Launch game

### Fix High Temperatures
1. Legion tab → Performance mode
2. Set to "Performance" for max cooling
3. Check thermal paste age
4. Clean vents if needed

### Improve Development Build Times
1. Development tab
2. Click "Analyze Build Performance"
3. Follow optimization suggestions

### Prepare for AI Workload
1. AI tab → "Optimize for LLM"
2. Select model size
3. Apply recommended settings
4. Monitor VRAM usage

## 🔄 Updates

Mr.Doc checks for updates automatically. To update manually:
```bash
git pull
npm install
npm run build
```

## 💡 Tips

1. **Keep Mr.Doc running** - It learns patterns over time
2. **Create profiles** - Save settings for different use cases
3. **Check weekly reports** - In the Analytics section
4. **Enable notifications** - For critical issues
5. **Use keyboard shortcuts** - Ctrl+Shift+M for quick metrics

## 🆘 Getting Help

- **Logs**: Check `logs/mrdoc.log` for errors
- **Debug Mode**: Add `--debug` flag when starting
- **Community**: Join Discord (link in app)
- **Issues**: GitHub issues page

Happy monitoring! 🖥️✨