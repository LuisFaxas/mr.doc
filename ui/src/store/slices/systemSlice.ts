import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { SystemInfo, DiagnosticResult } from '../../../../src/types';

interface SystemState {
  info: SystemInfo | null;
  realtimeData: any;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
}

const initialState: SystemState = {
  info: null,
  realtimeData: {},
  isConnected: false,
  isLoading: false,
  error: null,
};

export const connectToEngine = createAsyncThunk(
  'system/connect',
  async (_, { dispatch }) => {
    // Connect to Electron IPC
    if (window.api) {
      // Set up real-time listeners
      window.api.onRealtimeUpdate((data) => {
        dispatch(updateRealtimeData(data));
      });
      
      window.api.onDiagnosticResult((result) => {
        dispatch(addDiagnosticResult(result));
      });
      
      return true;
    }
    // In development, window.api might not be available
    console.warn('API not available - running in standalone mode');
    return false;
  }
);

export const fetchSystemInfo = createAsyncThunk(
  'system/fetchInfo',
  async () => {
    if (window.api) {
      return await window.api.getSystemInfo();
    }
    // Return mock data when API not available
    return {
      cpu: { brand: 'Intel Core i9', cores: 24, temperature: 45, load: 23 },
      gpu: { model: 'NVIDIA RTX 4090', vram: 24576, temperature: 52, load: 15 },
      memory: { total: 32 * 1024 * 1024 * 1024, used: 12 * 1024 * 1024 * 1024, speed: 5600 },
      storage: [{ name: 'NVMe SSD', size: 1024 * 1024 * 1024 * 1024, used: 512 * 1024 * 1024 * 1024, type: 'SSD', interface: 'NVMe' }]
    };
  }
);

const systemSlice = createSlice({
  name: 'system',
  initialState,
  reducers: {
    updateRealtimeData: (state, action: PayloadAction<any>) => {
      state.realtimeData = { ...state.realtimeData, ...action.payload };
    },
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(connectToEngine.fulfilled, (state) => {
        state.isConnected = true;
        state.error = null;
      })
      .addCase(connectToEngine.rejected, (state, action) => {
        state.isConnected = false;
        state.error = action.error.message || 'Failed to connect';
      })
      .addCase(fetchSystemInfo.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchSystemInfo.fulfilled, (state, action) => {
        state.isLoading = false;
        state.info = action.payload;
        state.error = null;
      })
      .addCase(fetchSystemInfo.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to fetch system info';
      });
  },
});

export const { updateRealtimeData, setConnectionStatus, clearError } = systemSlice.actions;

// Import store after it's created to avoid circular dependency
let store: any;
import('../store').then((module) => {
  store = module.store;
});

// Re-export for diagnostics slice
export const addDiagnosticResult = (result: DiagnosticResult) => ({
  type: 'diagnostics/addResult',
  payload: result,
});

export default systemSlice.reducer;