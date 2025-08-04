import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron';
import * as path from 'path';
import { DiagnosticEngine } from './core/engine/DiagnosticEngine';
import { Logger } from './core/utils/Logger';
import { ConfigManager } from './core/utils/ConfigManager';

class MrDocApplication {
  private mainWindow: BrowserWindow | null = null;
  private tray: Tray | null = null;
  private diagnosticEngine: DiagnosticEngine;
  private logger: Logger;
  private isQuitting: boolean = false;

  constructor() {
    this.logger = new Logger('MrDocApplication');
    this.diagnosticEngine = DiagnosticEngine.getInstance();
  }

  public async initialize(): Promise<void> {
    this.logger.info('Initializing Mr.Doc Application...');

    // Single instance lock - DISABLED FOR NOW TO FIX LAUNCH ISSUE
    // const gotTheLock = app.requestSingleInstanceLock();
    // if (!gotTheLock) {
    //   this.logger.warn('Another instance is already running');
    //   app.quit();
    //   return;
    // }

    // Set app user model id for Windows
    app.setAppUserModelId('com.mrdoc.diagnostics');

    // Handle second instance
    app.on('second-instance', () => {
      if (this.mainWindow) {
        if (this.mainWindow.isMinimized()) {
          this.mainWindow.restore();
        }
        this.mainWindow.focus();
      }
    });

    // Wait for app to be ready
    if (app.isReady()) {
      await this.onReady();
    } else {
      app.on('ready', () => this.onReady());
    }
    
    // App event handlers
    app.on('window-all-closed', () => this.onWindowAllClosed());
    app.on('activate', () => this.onActivate());
    app.on('before-quit', () => {
      this.isQuitting = true;
    });

    // IPC handlers
    this.setupIpcHandlers();
    
    this.logger.info('Application initialization complete');
  }

  private async onReady(): Promise<void> {
    this.logger.info('Application ready');

    try {
      // Create main window first
      this.createMainWindow();
      
      // Then initialize diagnostic engine in background
      this.diagnosticEngine.initialize()
        .then(() => this.diagnosticEngine.start())
        .then(() => {
          this.logger.info('Diagnostic engine started successfully');
          // Create system tray after engine is ready
          this.createTray();
        })
        .catch(error => {
          this.logger.error('Failed to initialize diagnostic engine', error);
          // Don't quit - let the UI work even if engine fails
        });

      this.logger.info('Application window created successfully');
    } catch (error) {
      this.logger.error('Failed to create application window', error);
      app.quit();
    }
  }

  private createMainWindow(): void {
    this.mainWindow = new BrowserWindow({
      width: 1400,
      height: 900,
      minWidth: 1200,
      minHeight: 700,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: path.join(__dirname, 'preload.js')
      },
      backgroundColor: '#1e1e1e',
      // Temporarily use standard frame to debug
      frame: true
    });

    // Load the UI
    // Always load from localhost in development for now
    const isDev = true; // Force development mode
    
    if (isDev) {
      // Read port from file or use default
      let port = 3000;
      try {
        const fs = require('fs');
        const portFile = path.join(__dirname, '..', '.port');
        if (fs.existsSync(portFile)) {
          port = parseInt(fs.readFileSync(portFile, 'utf8').trim());
        }
      } catch (err) {
        this.logger.warn('Could not read port file, using default 3000');
      }
      
      this.logger.info(`Loading UI from http://localhost:${port}`);
      this.mainWindow.loadURL(`http://localhost:${port}`);
      
      // Open DevTools for debugging
      this.mainWindow.webContents.openDevTools();
      
      // Handle load errors
      this.mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
        this.logger.error(`Failed to load http://localhost:${port}: ${errorDescription}`);
        setTimeout(() => {
          if (this.mainWindow && !this.mainWindow.isDestroyed()) {
            this.mainWindow.loadURL(`http://localhost:${port}`);
          }
        }, 3000);
      });
    } else {
      this.mainWindow.loadFile(path.join(__dirname, '..', 'ui', 'build', 'index.html'));
    }

    // Window event handlers
    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });

    this.mainWindow.on('close', (event) => {
      if (!this.isQuitting) {
        event.preventDefault();
        this.mainWindow?.hide();
      }
    });
  }

  private createTray(): void {
    const iconPath = path.join(__dirname, '..', 'assets', 'tray-icon.png');
    const icon = nativeImage.createFromPath(iconPath);
    
    this.tray = new Tray(icon);
    this.tray.setToolTip('Mr.Doc - System Diagnostics');

    const config = ConfigManager.getInstance();
    const currentMode = config.get('legion.performanceMode') || 'balanced';
    
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open Dashboard',
        click: () => {
          this.showMainWindow();
        }
      },
      {
        label: 'Performance Mode',
        submenu: [
          {
            label: 'Quiet',
            type: 'radio',
            checked: currentMode === 'quiet',
            click: () => this.setPerformanceMode('quiet')
          },
          {
            label: 'Balanced',
            type: 'radio',
            checked: currentMode === 'balanced',
            click: () => this.setPerformanceMode('balanced')
          },
          {
            label: 'Performance',
            type: 'radio',
            checked: currentMode === 'performance',
            click: () => this.setPerformanceMode('performance')
          }
        ]
      },
      { type: 'separator' },
      {
        label: 'Settings',
        click: () => {
          this.showMainWindow();
          this.mainWindow?.webContents.send('navigate', '/settings');
        }
      },
      { type: 'separator' },
      {
        label: 'Exit',
        click: () => {
          this.isQuitting = true;
          app.quit();
        }
      }
    ]);

    this.tray.setContextMenu(contextMenu);
    
    this.tray.on('double-click', () => {
      this.showMainWindow();
    });
  }

  private showMainWindow(): void {
    if (!this.mainWindow) {
      this.createMainWindow();
    } else {
      this.mainWindow.show();
      this.mainWindow.focus();
    }
  }

  private setupIpcHandlers(): void {
    // System info request
    ipcMain.handle('get-system-info', async () => {
      return this.diagnosticEngine.getSystemInfo();
    });

    // Performance profile
    ipcMain.handle('get-active-profile', async () => {
      return this.diagnosticEngine.getActiveProfile();
    });

    ipcMain.handle('apply-profile', async (event, profile) => {
      return this.diagnosticEngine.applyProfile(profile);
    });

    // Diagnostics
    ipcMain.handle('run-diagnostic', async (event, category) => {
      return this.diagnosticEngine.runDiagnostic(category);
    });

    // Configuration
    ipcMain.handle('get-config', async () => {
      return ConfigManager.getInstance().getConfig();
    });

    ipcMain.handle('update-config', async (event, updates) => {
      ConfigManager.getInstance().updateConfig(updates);
    });

    // Window controls
    ipcMain.on('window-minimize', () => {
      this.mainWindow?.minimize();
    });

    ipcMain.on('window-maximize', () => {
      if (this.mainWindow?.isMaximized()) {
        this.mainWindow.unmaximize();
      } else {
        this.mainWindow?.maximize();
      }
    });

    ipcMain.on('window-close', () => {
      this.mainWindow?.close();
    });

    // Real-time updates
    this.diagnosticEngine.on('realtime-update', (data) => {
      this.mainWindow?.webContents.send('realtime-update', data);
    });

    this.diagnosticEngine.on('diagnostic', (result) => {
      this.mainWindow?.webContents.send('diagnostic-result', result);
    });
  }

  private async setPerformanceMode(mode: 'quiet' | 'balanced' | 'performance'): Promise<void> {
    try {
      const config = ConfigManager.getInstance();
      config.set('legion.performanceMode', mode);
      
      // Apply the mode through the diagnostic engine
      this.logger.info(`Setting performance mode to: ${mode}`);
      
      // Update tray menu - recreate it with the new selection
      if (this.tray) {
        this.createTray(); // Recreate tray menu with updated selection
      }
    } catch (error) {
      this.logger.error('Failed to set performance mode', error);
    }
  }

  private onWindowAllClosed(): void {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  }

  private onActivate(): void {
    if (this.mainWindow === null) {
      this.createMainWindow();
    }
  }

  public async shutdown(): Promise<void> {
    this.logger.info('Shutting down application...');
    
    await this.diagnosticEngine.shutdown();
    
    if (this.tray) {
      this.tray.destroy();
    }
    
    this.logger.info('Application shut down');
  }
}

// Application entry point
let mrDoc: MrDocApplication | null = null;

// Ensure Electron is ready before initializing
if (app.isReady()) {
  mrDoc = new MrDocApplication();
  mrDoc.initialize().catch(error => {
    console.error('Failed to initialize Mr.Doc:', error);
    app.quit();
  });
} else {
  app.whenReady().then(() => {
    mrDoc = new MrDocApplication();
    mrDoc.initialize().catch(error => {
      console.error('Failed to initialize Mr.Doc:', error);
      app.quit();
    });
  });
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
});