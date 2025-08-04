// Global type definitions for the window object

export interface ElectronAPI {
  minimizeWindow: () => void;
  maximizeWindow: () => void;
  closeWindow: () => void;
  getSystemInfo: () => Promise<any>;
  onRealtimeUpdate: (callback: (data: any) => void) => void;
  onDiagnosticResult: (callback: (result: any) => void) => void;
}

declare global {
  interface Window {
    api?: ElectronAPI;
  }
}

export {};