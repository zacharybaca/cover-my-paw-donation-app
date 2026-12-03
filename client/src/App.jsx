import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Pages/Home/Home';
import Login from './components/Pages/Login/Login';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* Protected Dashboard Views inside Persistent Layout */}
      <Route element={<DashboardLayout />}>
        {/* Subscriber Self-Service */}
        <Route element={<RoleRoute allowedRoles={['Subscriber']} />}>
          <Route path="/subscriber" element={<SubscriberDashboard />} />
        </Route>

        {/* Wildcard Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
