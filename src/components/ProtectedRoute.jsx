import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { startProtectedPanelSync } from '../utils/firebaseBackend';
import {
  clearStaffSession,
  fetchStaffListFromCloud,
  getStaffSession,
  verifyAdminSession,
} from '../utils/orderStaffStorage';

function AuthGuardLoader({ label }) {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-4 text-white font-sans px-4">
      <div className="w-10 h-10 border-4 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
      <p className="text-sm font-bold tracking-wide text-slate-200">{label}</p>
    </div>
  );
}

/**
 * Protects Admin routes (/admin, /admin/dashboard, /admin/medicines) by verifying
 * Firebase Auth or the server-signed HttpOnly session cookie before rendering or syncing private data.
 */
export function ProtectedAdminRoute({ children }) {
  const location = useLocation();
  const [status, setStatus] = useState('checking'); // 'checking' | 'allowed' | 'denied'

  useEffect(() => {
    let active = true;
    let stopProtectedSync = null;

    const recheckSession = () => {
      verifyAdminSession().then((result) => {
        if (!active) return;
        if (result.authenticated) {
          if (!stopProtectedSync) {
            stopProtectedSync = startProtectedPanelSync('admin');
          }
          setStatus('allowed');
        } else {
          if (stopProtectedSync) {
            stopProtectedSync();
            stopProtectedSync = null;
          }
          setStatus('denied');
        }
      });
    };

    recheckSession();
    window.addEventListener('focus', recheckSession);

    return () => {
      active = false;
      window.removeEventListener('focus', recheckSession);
      if (stopProtectedSync) stopProtectedSync();
    };
  }, [location.pathname]);

  if (status === 'checking') {
    return <AuthGuardLoader label="Verifying secure Admin session..." />;
  }

  if (status === 'denied') {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}

/**
 * Protects Staff routes (/staff/dashboard) by validating session expiry and live
 * staff account active status in Firestore before rendering or syncing orders.
 */
export function ProtectedStaffRoute({ children }) {
  const location = useLocation();
  const [status, setStatus] = useState('checking'); // 'checking' | 'allowed' | 'denied'

  useEffect(() => {
    let active = true;
    let stopProtectedSync = null;

    async function checkStaff() {
      const session = getStaffSession();
      if (!session?.staffId) {
        if (active) setStatus('denied');
        return;
      }

      try {
        const staffList = await fetchStaffListFromCloud();
        if (!active) return;

        const matched = staffList.find(
          (s) =>
            String(s.staffId || '')
              .trim()
              .toLowerCase() === session.staffId.trim().toLowerCase()
        );
        if (!matched || matched.active === false) {
          clearStaffSession();
          setStatus('denied');
          return;
        }

        stopProtectedSync = startProtectedPanelSync('staff');
        setStatus('allowed');
      } catch {
        if (!active) return;
        clearStaffSession();
        setStatus('denied');
      }
    }

    checkStaff();

    return () => {
      active = false;
      if (stopProtectedSync) stopProtectedSync();
    };
  }, [location.pathname]);

  if (status === 'checking') {
    return <AuthGuardLoader label="Verifying Staff credentials..." />;
  }

  if (status === 'denied') {
    return <Navigate to="/staff/login" replace state={{ from: location }} />;
  }

  return children;
}
