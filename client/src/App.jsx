import { React, useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
// import Home from './components/Pages/Home/Home';
// import Login from './components/Pages/Login/Login';
// import Register from './components/Pages/Register/Register';
// import AdminLayout from './components/Layouts/AdminLayout/AdminLayout';
// import MainLayout from './components/Layouts/MainLayout/MainLayout';
import RoleRoute from './components/RoleRoute/RoleRoute';
import SplashScreen from './components/SplashScreen/SplashScreen';

function App() {

   const [showSplash, setShowSplash] = useState(true);

   const handleSplashFinish = () => {
     sessionStorage.setItem('mkb_splash_shown', 'true');
     setShowSplash(false);
   };

   useEffect(() => {
     if (!showSplash) return;

     // Fallback timer in case SplashScreen doesn't trigger onFinish itself
     const timer = setTimeout(() => {
       handleSplashFinish();
     }, 5000);

     return () => clearTimeout(timer);
   }, [showSplash]);

   if (showSplash) {
     return <SplashScreen onFinish={handleSplashFinish} />;
   }

  return (
    <div>
      <h1>Welcome to the App!</h1>
    </div>
    // <Routes>
    //   {/* Public Routes */}
    //   <Route path="/" element={<Home />} />
    //   <Route path="/login" element={<Login />} />
    //   <Route path="/register" element={<Register />} />

    //   {/* Protected Dashboard Views inside Persistent Layout */}
    //   <Route element={<MainLayout />}>
    //     {/* Subscriber Self-Service */}
    //     <Route element={<RoleRoute allowedRoles={['Subscriber']} />}>
    //       <Route path="/subscriber" element={<SubscriberDashboard />} />
    //     </Route>
    //     {/* Admin Panel */}
    //     <Route element={<RoleRoute allowedRoles={['Admin']} />}>
    //       <Route path="/admin" element={<AdminLayout />} />
    //     </Route>
    //     {/* Wildcard Fallback */}
    //     <Route path="*" element={<Navigate to="/" replace />} />
    //   </Route>
    // </Routes>
  );
}

export default App;
