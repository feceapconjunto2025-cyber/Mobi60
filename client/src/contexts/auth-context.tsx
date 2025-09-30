import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";

export interface AuthContextType {
  user: any | null;
  driver: any | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isInitialized: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

// Helper functions for localStorage
const AUTH_STORAGE_KEY = "mobi60_auth";

const saveAuthToStorage = (user: any, driver: any) => {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user, driver }));
  } catch (error) {
    console.error("Error saving auth to storage:", error);
  }
};

const loadAuthFromStorage = () => {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error loading auth from storage:", error);
  }
  return { user: null, driver: null };
};

const clearAuthFromStorage = () => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (error) {
    console.error("Error clearing auth from storage:", error);
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [driver, setDriver] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load auth from localStorage on mount
  useEffect(() => {
    const { user: storedUser, driver: storedDriver } = loadAuthFromStorage();
    if (storedUser) {
      setUser(storedUser);
      setDriver(storedDriver);
    }
    setIsInitialized(true);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        throw new Error("Invalid credentials");
      }
      
      const data = await response.json();
      setUser(data.user);
      setDriver(data.driver);
      saveAuthToStorage(data.user, data.driver);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (data: any) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      
      const result = await response.json();
      setUser(result.user);
      const driverData = data.isDriver && data.driverData ? result.driver : null;
      setDriver(driverData);
      saveAuthToStorage(result.user, driverData);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setDriver(null);
    clearAuthFromStorage();
  }, []);

  const value = { user, driver, login, register, logout, isLoading, isInitialized };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
