import { Navigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { ReactNode } from 'react';

export default function VerifiedRoute({ children }: { children: ReactNode }) {
  const { isLoggedIn, isVerified } = useAuth();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (!isVerified) {
    return <Navigate to="/verify" replace />;
  }

  return <>{children}</>;
}
