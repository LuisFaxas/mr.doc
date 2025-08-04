import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('api', {
  // System information
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  
  // Performance profiles
  getActiveProfile: () => ipcRenderer.invoke('get-active-profile'),
  applyProfile: (profile: any) => ipcRenderer.invoke('apply-profile', profile),
  
  // Diagnostics
  runDiagnostic: (category: string) => ipcRenderer.invoke('run-diagnostic', category),
  
  // Configuration
  getConfig: () => ipcRenderer.invoke('get-config'),
  updateConfig: (updates: any) => ipcRenderer.invoke('update-config', updates),
  
  // Window controls
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  
  // Real-time updates
  onRealtimeUpdate: (callback: (data: any) => void) => {
    ipcRenderer.on('realtime-update', (event, data) => callback(data));
  },
  
  onDiagnosticResult: (callback: (result: any) => void) => {
    ipcRenderer.on('diagnostic-result', (event, result) => callback(result));
  },
  
  onNavigate: (callback: (route: string) => void) => {
    ipcRenderer.on('navigate', (event, route) => callback(route));
  },
  
  // Remove listeners
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  }
});

// Type definitions for TypeScript
declare global {
  interface Window {
    api: {
      getSystemInfo: () => Promise<any>;
      getActiveProfile: () => Promise<any>;
      applyProfile: (profile: any) => Promise<void>;
      runDiagnostic: (category: string) => Promise<any>;
      getConfig: () => Promise<any>;
      updateConfig: (updates: any) => Promise<void>;
      minimizeWindow: () => void;
      maximizeWindow: () => void;
      closeWindow: () => void;
      onRealtimeUpdate: (callback: (data: any) => void) => void;
      onDiagnosticResult: (callback: (result: any) => void) => void;
      onNavigate: (callback: (route: string) => void) => void;
      removeAllListeners: (channel: string) => void;
    };
  }
}