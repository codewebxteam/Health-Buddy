import React, { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { startPublicCatalogSync } from './utils/firebaseBackend'
import { ProtectedAdminRoute, ProtectedStaffRoute } from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './components/Home'
import UploadPrescription from './components/UploadPrescription'
import AboutUs from './Pages/AboutUs'
import Contact from './Pages/Contact'
import Medicines from './Pages/Medicines'
import AdminMedicines from './Pages/AdminMedicines'
import AdminLogin from './Pages/Admin Pannel/AdminLogin'
import AdminDashboard from './Pages/Admin Pannel/AdminDashBord'
import StaffLogin from './Pages/Staff Pannel/StaffLogin'
import StaffDashboard from './Pages/Staff Pannel/StaffDashboard'
import './App.css'

function Layout() {
  const location = useLocation();
  const isPanelRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/staff');

  return (
    <div className={isPanelRoute ? '' : 'min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-amber-400 selection:text-slate-900 flex flex-col justify-between'}>
      {!isPanelRoute && <Navbar />}
      <div className={isPanelRoute ? '' : 'flex-1'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/upload-prescription" element={<UploadPrescription />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/about-us" element={<AboutUs />} />
          <Route path="/contact" element={<Contact />} />

          {/* Admin Routes (Protected) */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/medicines"
            element={
              <ProtectedAdminRoute>
                <AdminMedicines />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedAdminRoute>
                <Navigate to="/admin/dashboard" replace />
              </ProtectedAdminRoute>
            }
          />

          {/* Staff Routes (Protected) */}
          <Route path="/staff" element={<Navigate to="/staff/login" replace />} />
          <Route path="/staff/login" element={<StaffLogin />} />
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedStaffRoute>
                <StaffDashboard />
              </ProtectedStaffRoute>
            }
          />
          <Route
            path="/staff/*"
            element={
              <ProtectedStaffRoute>
                <Navigate to="/staff/dashboard" replace />
              </ProtectedStaffRoute>
            }
          />

          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      {!isPanelRoute && <Footer />}
    </div>
  );
}

function App() {
  useEffect(() => {
    const stopSync = startPublicCatalogSync();
    return () => stopSync();
  }, []);

  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}

export default App
