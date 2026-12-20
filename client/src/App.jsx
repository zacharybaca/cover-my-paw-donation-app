import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layouts/MainLayout/MainLayout';
import AdminLayout from './components/Layouts/AdminLayout/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

// Public & Auth Pages
import Home from './components/Pages/Home/Home';
import Explore from './components/Pages/Explore/Explore';
import CampaignDetail from './components/Pages/CampaignDetail/CampaignDetail';
import Login from './components/Pages/Login/Login';
import Register from './components/Pages/Register/Register';

// Protected User & Pet Owner Pages
import CreateCampaign from './components/Pages/CreateCampaign/CreateCampaign';
import UserDashboard from './components/Pages/UserDashboard/UserDashboard';
import ConnectReturn from './components/Pages/ConnectReturn/ConnectReturn';
import ConnectReauth from './components/Pages/ConnectReauth/ConnectReauth';

// Admin Moderation Page
import AdminPortal from './components/Pages/AdminPortal/AdminPortal';

export default function App() {
  return (
    <Routes>
      {/* Standard Shell (Navbar + Footer) */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/campaigns/:id" element={<CampaignDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Authenticated User Routes */}
        <Route
          path="/create-campaign"
          element={
            <ProtectedRoute allowedRoles={['pet_owner', 'admin']}>
              <CreateCampaign />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/connect/return"
          element={
            <ProtectedRoute allowedRoles={['pet_owner', 'admin']}>
              <ConnectReturn />
            </ProtectedRoute>
          }
        />
        <Route
          path="/connect/reauth"
          element={
            <ProtectedRoute allowedRoles={['pet_owner', 'admin']}>
              <ConnectReauth />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Full-Height Admin Shell (Navbar only, no Footer) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminPortal />} />
      </Route>

      {/* Fallback Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
