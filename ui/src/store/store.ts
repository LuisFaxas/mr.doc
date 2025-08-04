import { configureStore } from '@reduxjs/toolkit';
import systemReducer from './slices/systemSlice';
import legionReducer from './slices/legionSlice';
import diagnosticsReducer from './slices/diagnosticsSlice';

export const store = configureStore({
  reducer: {
    system: systemReducer,
    legion: legionReducer,
    diagnostics: diagnosticsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;