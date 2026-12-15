import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Pages/Home/Home';
import Login from './components/Pages/Login/Login';
import Regsiter from './components/Pages/Register/Register';
import AdminLayout from './components/Layouts/AdminLayout/AdminLayout';
import MainLayout from './components/Layouts/MainLayout/MainLayout';
import RoleRoute from './components/RoleRoute/RoleRoute';

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Regsiter />} />

      {/* Protected Dashboard Views inside Persistent Layout */}
      <Route element={<MainLayout />}>
        {/* Subscriber Self-Service */}
        <Route element={<RoleRoute allowedRoles={['Subscriber']} />}>
          <Route path="/subscriber" element={<SubscriberDashboard />} />
        </Route>
        {/* Admin Panel */}
        <Route element={<RoleRoute allowedRoles={['Admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        {/* Wildcard Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
