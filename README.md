# Mr.Doc - Advanced Windows System Diagnostics

![Mr.Doc Logo](docs/logo.png)

## 🚀 Overview

Mr.Doc is a comprehensive Windows diagnostic software specifically optimized for high-performance gaming laptops like the Lenovo Legion Pro 7i. It provides deep system analysis, predictive maintenance, and intelligent optimization for gaming, content creation, development, and AI workloads.

## ✨ Features

### 🎮 Gaming Optimization
- **DLSS 3 Frame Generation** - Automatic optimization for RTX 40 series
- **Real-time Performance Monitoring** - FPS, frame time, and latency analysis
- **Game Detection** - Automatic profile switching
- **DirectX 12 Ultimate** - Full feature support

### 💻 Hardware Monitoring
- **Intel 14th Gen Optimization** - P-core/E-core monitoring
- **NVIDIA RTX 4090 Mobile** - Full GPU feature support
- **DDR5 Memory** - Performance tracking and optimization
- **NVMe Gen 4** - Storage health and performance

### 🔧 Legion-Specific Features
- **Performance Modes** - Quiet, Balanced, Performance
- **Thermal Management** - Custom fan curves and vapor chamber monitoring
- **Battery Optimization** - Conservation mode and rapid charge
- **Hybrid GPU** - Advanced Optimus control

### 🤖 Intelligence & Prediction
- **Predictive Maintenance** - Component failure prediction
- **Automated Optimization** - One-click system tuning
- **Pattern Recognition** - Anomaly detection
- **Smart Profiles** - Context-aware settings

## 📋 System Requirements

### Minimum
- Windows 10 version 2004 (20H1) or later
- Intel 10th Gen or AMD Ryzen 3000 series
- NVIDIA GTX 1650 or AMD RX 5500
- 8GB DDR4 RAM
- 500MB available storage

### Recommended
- Windows 11 version 22H2 or later
- Intel 12th Gen or AMD Ryzen 5000 series
- NVIDIA RTX 3060 or AMD RX 6600
- 16GB DDR4/DDR5 RAM
- 1GB available space on NVMe SSD

### Optimized For
- **Lenovo Legion Pro 7i**
  - Intel Core i9-14900HX (24 cores/32 threads)
  - NVIDIA GeForce RTX 4090 Laptop GPU (16GB VRAM)
  - 32GB DDR5-5600 RAM
  - Windows 11 Pro

## 🛠️ Installation

### For Users

1. Download the latest release from [Releases](https://github.com/mrdoc/releases)
2. Run `MrDoc-Setup-0.1.0.exe` as Administrator
3. Follow the installation wizard
4. Launch Mr.Doc from the Start Menu or system tray

### For Developers

```bash
# Clone the repository
git clone https://github.com/yourusername/mrdoc.git
cd mrdoc

# Install dependencies
npm install
cd ui && npm install && cd ..

# Run optimized version (RECOMMENDED - prevents CPU spikes)
./start-optimized.bat

# Or run in development mode
npm run dev

# Build for production
npm run build

# Create installer
npm run dist
```

### ⚠️ Important Performance Note
Always use `start-optimized.bat` to run the application. This version includes CPU optimizations that prevent 100% CPU usage spikes.

## 🎯 Quick Start

1. **Launch Mr.Doc** - The app starts in the system tray
2. **Open Dashboard** - Right-click tray icon and select "Open Dashboard"
3. **Choose Profile** - Select Gaming, Productivity, or Creative mode
4. **Monitor Performance** - View real-time system metrics
5. **Optimize** - Click "Optimize Now" for one-click improvements

## 🏗️ Architecture

### Technology Stack
- **Backend**: Node.js with TypeScript, Electron
- **Frontend**: React 18 with Material-UI
- **Data Collection**: WMI, ETW, NVIDIA NVML
- **Database**: SQLite (config), InfluxDB (metrics)
- **Analysis**: TensorFlow.js for ML predictions

### Module System
- **Core Engine** - Orchestrates all diagnostics
- **Hardware Module** - System component monitoring
- **Legion Module** - Lenovo-specific features
- **Gaming Module** - Game optimization
- **UI Components** - React-based dashboard

## 📸 Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Legion Control Center
![Legion Control](docs/screenshots/legion-control.png)

### Gaming Optimization
![Gaming](docs/screenshots/gaming.png)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 Development

### Project Structure
```
mr-doc/
├── src/                 # TypeScript source files
│   ├── core/           # Core engine and utilities
│   ├── modules/        # Diagnostic modules
│   ├── collectors/     # Data collection services
│   └── ui/            # User interface
├── ui/                 # React frontend
├── tests/             # Test suites
├── docs/              # Documentation
└── assets/            # Icons and resources
```

### Building from Source
```bash
# Install dependencies
npm install

# Run TypeScript compiler
npm run build:electron

# Build React UI
npm run build:ui

# Create distributable
npm run dist
```

## 🐛 Troubleshooting

### Common Issues

**Q: App won't start**
- Run as Administrator
- Check Windows Defender exclusions
- Verify .NET Framework 4.8 is installed

**Q: Can't detect GPU**
- Update NVIDIA drivers
- Ensure nvidia-smi is accessible
- Check GPU power state

**Q: Legion features not working**
- Update Lenovo drivers
- Disable Lenovo Vantage if running
- Check BIOS settings

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Lenovo Legion community for feedback and testing
- NVIDIA for GPU monitoring APIs
- Intel for CPU optimization documentation
- Open source contributors

## 📞 Support

- **Documentation**: [docs.mrdoc.app](https://docs.mrdoc.app)
- **Discord**: [Join our community](https://discord.gg/mrdoc)
- **Issues**: [GitHub Issues](https://github.com/mrdoc/issues)
- **Email**: support@mrdoc.app

## 🔮 Roadmap

- [ ] Linux support (Q2 2024)
- [ ] Cloud sync for profiles
- [ ] Mobile companion app
- [ ] AI-powered game settings
- [ ] Streaming optimization
- [ ] VR performance tools

---

Made with ❤️ for the PC Master Race