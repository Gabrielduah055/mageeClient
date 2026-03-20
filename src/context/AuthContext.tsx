import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isVerified: boolean;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  isVerified: boolean;
  login: (token: string, user: User) => void;
  updateVerified: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('magee_token'));
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('magee_user');
    return stored ? JSON.parse(stored) : null;
  });

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('magee_token', newToken);
    localStorage.setItem('magee_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const updateVerified = (newToken: string, updatedUser: User) => {
    localStorage.setItem('magee_token', newToken);
    localStorage.setItem('magee_user', JSON.stringify(updatedUser));
    setToken(newToken);
    setUser(updatedUser);
  };

  const logout = () => {
    localStorage.removeItem('magee_token');
    localStorage.removeItem('magee_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoggedIn: !!token && !!user,
        isVerified: !!user?.isVerified,
        login,
        updateVerified,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
