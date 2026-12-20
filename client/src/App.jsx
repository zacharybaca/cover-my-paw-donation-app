import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout/MainLayout';
import AdminLayout from './layouts/AdminLayout/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

// Public & Auth Pages
import Home from './pages/Home/Home';
import Explore from './pages/Explore/Explore';
import CampaignDetail from './pages/CampaignDetail/CampaignDetail';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';

// Protected User & Pet Owner Pages
import CreateCampaign from './pages/CreateCampaign/CreateCampaign';
import UserDashboard from './pages/UserDashboard/UserDashboard';
import ConnectReturn from './pages/ConnectReturn/ConnectReturn';
import ConnectReauth from './pages/ConnectReauth/ConnectReauth';

// Admin Moderation Page
import AdminPortal from './pages/AdminPortal/AdminPortal';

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
