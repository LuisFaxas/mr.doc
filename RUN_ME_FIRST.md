# 🚀 Mr.Doc - Step by Step Guide

## Step 1: Verify Setup
```bash
cd "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"
node test-setup.js
```

## Step 2: Install Dependencies
```bash
# Install main project dependencies
npm install

# Install UI dependencies
cd ui
npm install
cd ..
```

## Step 3: First Run (Development Mode)

### Option A: Run Everything Together
```bash
npm run dev
```
This will:
- Start the Electron app
- Start the React dev server
- Open the app window automatically

### Option B: Run Separately (for debugging)
```bash
# Terminal 1: Start React UI
cd ui
npm start

# Terminal 2: Start Electron
cd ..
npm run dev:electron
```

## Step 4: What You Should See

1. **System Tray Icon** - Mr.Doc icon appears in system tray
2. **Main Window** - Dashboard opens showing:
   - CPU usage gauge
   - GPU temperature
   - Memory usage
   - Real-time charts

3. **Console Output** - You'll see:
   ```
   [MrDocApplication] Application ready
   [DiagnosticEngine] Initializing Diagnostic Engine...
   [ModuleManager] Loading module: hardware
   [ModuleManager] Loading module: legion
   [ModuleManager] Loading module: gaming
   ```

## Step 5: Test Basic Features

### 1. Check System Monitoring
- CPU percentage should match Task Manager
- GPU temp should show if you have NVIDIA GPU
- Memory usage should be accurate

### 2. Test Legion Features (if on Legion laptop)
- Click "Legion" tab
- Try changing performance modes
- Listen for fan speed changes

### 3. Test Gaming Module
- Click "Gaming" tab
- Click "Scan for Games"
- Should detect Steam/Epic games

## Step 6: Common Issues & Fixes

### Issue: "Cannot find module" error
```bash
# Make sure you're in the right directory
cd "C:\1) FAXAS\CODING PROJECTS\Mr.Doc"

# Clean install
rm -rf node_modules
rm -rf ui/node_modules
npm install
cd ui && npm install && cd ..
```

### Issue: "Port 3000 already in use"
```bash
# Find and kill the process
netstat -ano | findstr :3000
taskkill /PID [PID_NUMBER] /F
```

### Issue: "WMI Access Denied"
- Close the app
- Right-click the terminal
- Select "Run as Administrator"
- Run `npm run dev` again

### Issue: Black/Empty Window
- Wait 10-15 seconds for React to compile
- Check if http://localhost:3000 works in browser
- Look for errors in console

## Step 7: Build for Production

### Create Executable
```bash
# Build both Electron and React
npm run build

# Create Windows installer
npm run dist
```

The installer will be in `dist-electron/` folder.

## Step 8: Features to Explore

1. **Real-time Monitoring**
   - Run a game or heavy app
   - Watch metrics update live

2. **Performance Profiles**
   - Try different profiles
   - Notice system behavior changes

3. **Temperature Alerts**
   - Stress test your CPU/GPU
   - See warning notifications

4. **Game Optimization**
   - Select a game
   - Apply optimizations
   - Check FPS improvements

## 📱 Quick Test Checklist

- [ ] App launches without errors
- [ ] System tray icon appears
- [ ] Main window shows dashboard
- [ ] CPU usage updates in real-time
- [ ] Can navigate between tabs
- [ ] Settings page opens
- [ ] Can minimize to tray
- [ ] Double-click tray reopens window

## 🎯 Next Steps

1. **Customize Settings**
   - Open Settings tab
   - Adjust update intervals
   - Enable/disable modules

2. **Create Profiles**
   - Set up Gaming profile
   - Configure Work profile
   - Save AI/ML profile

3. **Monitor Performance**
   - Leave running in background
   - Check daily reports
   - Review optimization tips

## 💡 Pro Tips

- **Keyboard Shortcuts**
  - `Ctrl+Shift+D` - Toggle dashboard
  - `Ctrl+Shift+G` - Gaming mode
  - `Ctrl+Q` - Quit app

- **Debug Mode**
  - Press `F12` in app for DevTools
  - Check console for errors
  - Monitor network requests

## 🆘 Still Having Issues?

1. Check `logs/mrdoc.log`
2. Run with debug flag: `npm run dev -- --debug`
3. Create GitHub issue with:
   - Error message
   - Steps to reproduce
   - System specs

## 🎉 Success!

If everything works:
- Star the project ⭐
- Report bugs you find
- Suggest new features
- Share with friends!

Happy monitoring! 🖥️✨