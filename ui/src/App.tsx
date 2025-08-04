import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Hardware from './pages/Hardware';
import Gaming from './pages/Gaming';
import Legion from './pages/Legion';
import Settings from './pages/Settings';
import { useAppDispatch } from './store/hooks';
import { connectToEngine } from './store/slices/systemSlice';

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Connect to the diagnostic engine
    dispatch(connectToEngine());
  }, [dispatch]);

  return (
    <Router>
      <Box sx={{ display: 'flex', height: '100vh', bgcolor: 'background.default' }}>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/hardware" element={<Hardware />} />
            <Route path="/gaming" element={<Gaming />} />
            <Route path="/legion" element={<Legion />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </Box>
    </Router>
  );
}

export default App;