# Mr.Doc Testing Checklist

## 🚀 How to Run Mr.Doc

### Method 1: Using the batch file (Easiest)
```bash
cd "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"
run-dev.bat
```

### Method 2: Manual commands
```bash
cd "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"
npm run dev
```

## 🧪 What Happens When You Run It

1. **Terminal Output**: You'll see:
   ```
   [nodemon] starting `tsc && electron .`
   [MrDocApplication] Application ready
   [DiagnosticEngine] Initializing Diagnostic Engine...
   ```

2. **System Tray Icon**: A new icon appears in your system tray (bottom-right)

3. **Main Window**: The dashboard opens automatically showing:
   - CPU usage gauge
   - GPU temperature
   - Memory usage
   - Real-time charts

4. **React Dev Server**: Opens on http://localhost:3000 (for development)

## ✅ Testing Checklist

### Basic Functionality
- [ ] App launches without errors
- [ ] System tray icon appears
- [ ] Main window opens
- [ ] Can minimize to tray
- [ ] Can restore from tray
- [ ] Right-click tray menu works

### Dashboard Testing
- [ ] CPU percentage updates in real-time
- [ ] GPU temperature shows (if NVIDIA GPU)
- [ ] Memory usage is accurate
- [ ] Charts animate properly
- [ ] Dark theme looks correct

### Navigation Testing
- [ ] Click "Hardware" tab - shows detailed specs
- [ ] Click "Legion" tab - shows performance modes
- [ ] Click "Gaming" tab - shows game scanning
- [ ] Click "Settings" tab - shows preferences
- [ ] All tabs load without errors

### Legion Features (if on Legion laptop)
- [ ] Performance modes show current mode
- [ ] Clicking "Performance" increases fan speed
- [ ] Clicking "Quiet" reduces fan speed
- [ ] Fan speed indicator updates

### Gaming Module
- [ ] Click "Scan for Games" button
- [ ] Detects installed Steam games
- [ ] Detects Epic Games
- [ ] Shows game list with icons

### System Monitoring
- [ ] Run a CPU stress test (Prime95)
- [ ] Watch CPU temperature rise
- [ ] See warning if temp > 80°C
- [ ] Run a GPU benchmark
- [ ] Watch GPU metrics update

### Performance Testing
- [ ] Open Task Manager
- [ ] Check Mr.Doc CPU usage (should be < 5%)
- [ ] Check memory usage (should be < 200MB)
- [ ] Leave running for 10 minutes
- [ ] Verify no memory leaks

## 🐛 Common Issues & Solutions

### Issue: Window is blank/black
**Solution**: Wait 10-15 seconds for React to compile. Check console for errors.

### Issue: "Cannot find module" error
**Solution**: 
```bash
cd "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"
rm -rf node_modules dist
npm install
cd ui && npm install && cd ..
npm run build:electron
```

### Issue: Port 3000 already in use
**Solution**:
```bash
# Find the process
netstat -ano | findstr :3000
# Kill it (replace 1234 with actual PID)
taskkill /PID 1234 /F
```

### Issue: No GPU temperature
**Solution**: 
- Update NVIDIA drivers
- Run as Administrator
- Check if `nvidia-smi` works in terminal

### Issue: Legion features not working
**Solution**:
- Must run as Administrator
- Update Lenovo drivers
- Close Lenovo Vantage

## 📊 Expected Behavior

### CPU Monitoring
- Shows all cores (P-cores and E-cores for Intel 14th gen)
- Temperature per core
- Clock speeds update in real-time
- Usage percentage accurate to Task Manager

### GPU Monitoring (RTX 4090)
- Shows 16GB VRAM
- Temperature typically 30-40°C idle
- Power draw 30-50W idle
- DLSS 3 and Frame Generation available

### Memory (32GB DDR5)
- Shows correct total (32GB)
- Speed shows as 5600MHz
- Usage updates every second

### Storage
- Shows NVMe drives
- Health percentage
- Temperature if available
- Read/write speeds

## 🎮 Testing Game Features

1. **Install a test game** (if needed)
   - Any Steam or Epic game works

2. **Game Detection**
   - Gaming tab → "Scan for Games"
   - Should find all installed games

3. **Game Optimization**
   - Select a game
   - Click "Optimize"
   - Check if settings applied

4. **Performance Overlay**
   - Launch a game
   - Press Ctrl+Shift+O for overlay
   - Shows FPS, GPU usage, temps

## 🔍 Debug Mode

For detailed logging:
```bash
# Windows
set DEBUG=* && npm run dev

# or edit package.json dev script to:
"dev": "set DEBUG=* && concurrently \"npm run dev:electron\" \"npm run dev:ui\""
```

## 📝 Test Report Template

```
Date: [Today's date]
Version: 0.1.0
Tester: [Your name]

Environment:
- OS: Windows [version]
- Node: [version]
- GPU: [model]
- Laptop: [Legion Pro 7i or other]

Test Results:
✅ App launches successfully
✅ System monitoring works
⚠️ Legion features (N/A - not Legion laptop)
❌ GPU temp not showing (driver issue)

Issues Found:
1. [Description]
2. [Description]

Performance:
- Startup time: [X seconds]
- Idle CPU usage: [X%]
- Idle memory: [X MB]
```

## 🎉 Success Criteria

The app is working correctly if:
1. Launches without errors ✓
2. Shows accurate system metrics ✓
3. Updates in real-time ✓
4. Responds to user input ✓
5. Maintains low resource usage ✓

## 📸 Taking Screenshots

For bug reports, press:
- `F12` - Opens DevTools
- `Win + Shift + S` - Windows screenshot tool
- Include console errors in reports

---

Happy Testing! 🚀 Remember to run as Administrator for full features!