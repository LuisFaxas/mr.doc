import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DiagnosticResult } from '../../../../src/types';

interface DiagnosticsState {
  results: DiagnosticResult[];
  activeAlerts: DiagnosticResult[];
  history: DiagnosticResult[];
}

const initialState: DiagnosticsState = {
  results: [],
  activeAlerts: [],
  history: [],
};

const diagnosticsSlice = createSlice({
  name: 'diagnostics',
  initialState,
  reducers: {
    addResult: (state, action: PayloadAction<DiagnosticResult>) => {
      state.results.push(action.payload);
      
      // Add to history
      state.history.push(action.payload);
      
      // Keep only last 1000 history items
      if (state.history.length > 1000) {
        state.history = state.history.slice(-1000);
      }
      
      // Update active alerts
      if (action.payload.severity === 'critical' || action.payload.severity === 'error') {
        state.activeAlerts.push(action.payload);
      }
    },
    clearResults: (state) => {
      state.results = [];
    },
    dismissAlert: (state, action: PayloadAction<number>) => {
      state.activeAlerts = state.activeAlerts.filter((_, index) => index !== action.payload);
    },
    clearAlerts: (state) => {
      state.activeAlerts = [];
    },
  },
});

export const { addResult, clearResults, dismissAlert, clearAlerts } = diagnosticsSlice.actions;
export default diagnosticsSlice.reducer;