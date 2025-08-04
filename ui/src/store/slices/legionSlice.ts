import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

interface LegionProfile {
  name: string;
  performanceMode: 'quiet' | 'balanced' | 'performance';
  fanMode: 'auto' | 'custom';
  fanCurves?: any[];
  hybridMode: 'off' | 'auto' | 'igpu-only';
  rapidCharge: boolean;
  batteryConservation: boolean;
}

interface ThermalState {
  cpuTemp: number;
  gpuTemp: number;
  systemTemp: number;
  cpuFanSpeed: number;
  gpuFanSpeed: number;
  thermalMode: string;
}

interface LegionState {
  currentProfile: LegionProfile | null;
  thermalState: ThermalState | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: LegionState = {
  currentProfile: null,
  thermalState: null,
  isLoading: false,
  error: null,
};

export const setPerformanceMode = createAsyncThunk(
  'legion/setPerformanceMode',
  async (mode: 'quiet' | 'balanced' | 'performance') => {
    // This would call the Legion controller through IPC
    console.log('Setting performance mode:', mode);
    return mode;
  }
);

export const setFanMode = createAsyncThunk(
  'legion/setFanMode',
  async ({ mode, curves }: { mode: 'auto' | 'custom'; curves?: any[] }) => {
    console.log('Setting fan mode:', mode);
    return { mode, curves };
  }
);

export const setBatteryMode = createAsyncThunk(
  'legion/setBatteryMode',
  async ({ conservation, rapidCharge }: { conservation: boolean; rapidCharge: boolean }) => {
    console.log('Setting battery mode:', { conservation, rapidCharge });
    return { conservation, rapidCharge };
  }
);

const legionSlice = createSlice({
  name: 'legion',
  initialState,
  reducers: {
    updateThermalState: (state, action: PayloadAction<ThermalState>) => {
      state.thermalState = action.payload;
    },
    updateProfile: (state, action: PayloadAction<LegionProfile>) => {
      state.currentProfile = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Performance mode
      .addCase(setPerformanceMode.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(setPerformanceMode.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentProfile) {
          state.currentProfile.performanceMode = action.payload;
        }
      })
      .addCase(setPerformanceMode.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to set performance mode';
      })
      // Fan mode
      .addCase(setFanMode.fulfilled, (state, action) => {
        if (state.currentProfile) {
          state.currentProfile.fanMode = action.payload.mode;
          if (action.payload.curves) {
            state.currentProfile.fanCurves = action.payload.curves;
          }
        }
      })
      // Battery mode
      .addCase(setBatteryMode.fulfilled, (state, action) => {
        if (state.currentProfile) {
          state.currentProfile.batteryConservation = action.payload.conservation;
          state.currentProfile.rapidCharge = action.payload.rapidCharge;
        }
      });
  },
});

export const { updateThermalState, updateProfile, clearError } = legionSlice.actions;
export default legionSlice.reducer;