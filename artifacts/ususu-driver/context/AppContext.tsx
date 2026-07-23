import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserMode = 'rider' | 'driver';

export interface AppUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  driverId: number | null; // set if the user is a registered Ususu driver
}

interface Driver {
  id: number;
  userId: number;
  vehicleInfo: string;
  status: string;
  rating: number;
}

interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  vehicleInfo?: string;
  mode: UserMode;
}

interface AppContextType {
  user: AppUser | null;
  mode: UserMode | null;
  isLoading: boolean;
  login: (email: string, password: string, mode: UserMode) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  switchMode: (mode: UserMode) => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE = {
  TOKEN: 'ususu_token',
  MODE: 'ususu_mode',
};

const BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : '';

async function apiFetch(path: string, options?: RequestInit) {
  const token = await AsyncStorage.getItem(STORAGE.TOKEN);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> | undefined),
  };
  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try { const j = await res.json(); msg = j.error ?? msg; } catch {}
    throw new Error(msg);
  }
  return res.json();
}

function toAppUser(raw: any, driver: Driver | null): AppUser {
  return {
    id: raw.id,
    name: raw.fullName ?? raw.name ?? '',
    email: raw.email,
    phone: raw.phone ?? '',
    role: raw.role ?? 'member',
    driverId: driver?.id ?? null,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [mode, setMode] = useState<UserMode | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from stored bearer token on mount
  useEffect(() => {
    (async () => {
      try {
        const [token, savedMode] = await Promise.all([
          AsyncStorage.getItem(STORAGE.TOKEN),
          AsyncStorage.getItem(STORAGE.MODE),
        ]);
        if (savedMode) setMode(savedMode as UserMode);
        if (token) {
          // Verify token is still valid + load user profile
          const raw = await apiFetch('/api/auth/me');
          const driver = await apiFetch('/api/drivers/me').catch(() => null);
          setUser(toAppUser(raw, driver));
        }
      } catch {
        // Token expired or invalid — clear it silently
        await AsyncStorage.multiRemove([STORAGE.TOKEN, STORAGE.MODE]);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function login(email: string, password: string, loginMode: UserMode) {
    const data = await apiFetch('/api/auth/mobile-login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await AsyncStorage.multiSet([
      [STORAGE.TOKEN, data.token],
      [STORAGE.MODE, loginMode],
    ]);
    setUser(toAppUser(data.user, data.driver));
    setMode(loginMode);
  }

  async function register(data: RegisterData) {
    const res = await apiFetch('/api/auth/mobile-register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        vehicleInfo: data.vehicleInfo,
      }),
    });
    await AsyncStorage.multiSet([
      [STORAGE.TOKEN, res.token],
      [STORAGE.MODE, data.mode],
    ]);
    setUser(toAppUser(res.user, res.driver));
    setMode(data.mode);
  }

  async function logout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    await AsyncStorage.multiRemove([STORAGE.TOKEN, STORAGE.MODE]);
    setUser(null);
    setMode(null);
  }

  async function switchMode(newMode: UserMode) {
    await AsyncStorage.setItem(STORAGE.MODE, newMode);
    setMode(newMode);
  }

  return (
    <AppContext.Provider value={{ user, mode, isLoading, login, register, logout, switchMode }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
