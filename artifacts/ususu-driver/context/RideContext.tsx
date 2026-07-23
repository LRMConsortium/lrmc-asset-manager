import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from './AppContext';

export type RideStatus = 'requested' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
export type PaymentMethod = 'wallet' | 'card' | 'cash';

export interface Ride {
  id: number;
  riderId: number;
  driverId: number | null;
  pickup: string;
  dropoff: string;
  fareCents: number;
  status: RideStatus;
  createdAt: string;
  // client-side extras (not persisted to server)
  paymentMethod?: PaymentMethod;
}

interface RideContextType {
  rides: Ride[];
  pendingRides: Ride[];
  activeRide: Ride | null;
  isOnline: boolean;
  isRefreshing: boolean;
  earnings: { todayCents: number; weekCents: number; totalTrips: number };
  bookRide: (pickup: string, dropoff: string, fareCents: number, payment: PaymentMethod) => Promise<void>;
  acceptRide: (rideId: number) => Promise<void>;
  declineRide: (rideId: number) => void;
  startTrip: (rideId: number) => Promise<void>;
  completeTrip: (rideId: number) => Promise<void>;
  cancelRide: (rideId: number) => Promise<void>;
  setOnline: (online: boolean) => void;
  myRides: () => Ride[];
  refresh: () => Promise<void>;
}

const RideContext = createContext<RideContextType | null>(null);

const ONLINE_KEY    = 'ususu_online';
const DECLINED_KEY  = 'ususu_declined_rides';
const POLL_INTERVAL = 5000; // 5 s

const BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : '';

async function apiFetch(path: string, options?: RequestInit) {
  const token = await AsyncStorage.getItem('ususu_token');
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
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export function RideProvider({ children }: { children: React.ReactNode }) {
  const { user } = useApp();

  const [rides, setRides]                 = useState<Ride[]>([]);
  const [isOnline, setIsOnlineState]      = useState(false);
  const [isRefreshing, setIsRefreshing]   = useState(false);
  const [declinedIds, setDeclinedIds]     = useState<Set<number>>(new Set());
  const pollRef                           = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load online state + declined set from storage
  useEffect(() => {
    (async () => {
      const [online, declined] = await Promise.all([
        AsyncStorage.getItem(ONLINE_KEY),
        AsyncStorage.getItem(DECLINED_KEY),
      ]);
      if (online === 'true') setIsOnlineState(true);
      if (declined) {
        try { setDeclinedIds(new Set(JSON.parse(declined))); } catch {}
      }
    })();
  }, []);

  // Fetch rides from the API
  const fetchRides = useCallback(async () => {
    if (!user) return;
    try {
      const data: Ride[] = await apiFetch('/api/rides');
      setRides(data ?? []);
    } catch {
      // Silently ignore — we keep the last known list
    }
  }, [user]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchRides();
    setIsRefreshing(false);
  }, [fetchRides]);

  // Poll while user is logged in
  useEffect(() => {
    if (!user) {
      setRides([]);
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }
    fetchRides();
    pollRef.current = setInterval(fetchRides, POLL_INTERVAL);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [user, fetchRides]);

  // ── Computed views ────────────────────────────────────────────────────────

  const activeRide = rides.find(
    r => r.status === 'accepted' || r.status === 'in_progress'
  ) ?? null;

  // Pending rides = "requested" rides that this driver hasn't locally declined
  const pendingRides = rides.filter(
    r => r.status === 'requested' && !declinedIds.has(r.id)
  );

  const now      = Date.now();
  const todayStr = new Date().toDateString();
  const myCompleted = rides.filter(r => {
    if (r.status !== 'completed') return false;
    // For drivers: filter rides they drove (driverId matches their driverId)
    if (user?.driverId) return r.driverId === user.driverId;
    // For riders: filter their own booked rides
    return r.riderId === user?.id;
  });

  const earnings = {
    todayCents:  myCompleted.filter(r => new Date(r.createdAt).toDateString() === todayStr).reduce((s, r) => s + r.fareCents, 0),
    weekCents:   myCompleted.filter(r => now - new Date(r.createdAt).getTime() < 7 * 86400000).reduce((s, r) => s + r.fareCents, 0),
    totalTrips:  myCompleted.length,
  };

  // ── Actions ───────────────────────────────────────────────────────────────

  async function bookRide(pickup: string, dropoff: string, fareCents: number, _payment: PaymentMethod) {
    const ride: Ride = await apiFetch('/api/rides', {
      method: 'POST',
      body: JSON.stringify({ pickup, dropoff, fareCents }),
    });
    setRides(prev => [...prev, ride]);
  }

  async function acceptRide(rideId: number) {
    if (!user?.driverId) throw new Error('You are not registered as a driver');
    const ride: Ride = await apiFetch(`/api/rides/${rideId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'accepted', driverId: user.driverId }),
    });
    setRides(prev => prev.map(r => r.id === rideId ? ride : r));
  }

  function declineRide(rideId: number) {
    // Local-only: mark this ride as skipped so it disappears from the queue
    setDeclinedIds(prev => {
      const next = new Set(prev);
      next.add(rideId);
      AsyncStorage.setItem(DECLINED_KEY, JSON.stringify([...next]));
      return next;
    });
  }

  async function startTrip(rideId: number) {
    const ride: Ride = await apiFetch(`/api/rides/${rideId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'in_progress' }),
    });
    setRides(prev => prev.map(r => r.id === rideId ? ride : r));
  }

  async function completeTrip(rideId: number) {
    const ride: Ride = await apiFetch(`/api/rides/${rideId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'completed' }),
    });
    setRides(prev => prev.map(r => r.id === rideId ? ride : r));
  }

  async function cancelRide(rideId: number) {
    const ride: Ride = await apiFetch(`/api/rides/${rideId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'cancelled' }),
    });
    setRides(prev => prev.map(r => r.id === rideId ? ride : r));
  }

  function setOnline(online: boolean) {
    setIsOnlineState(online);
    AsyncStorage.setItem(ONLINE_KEY, String(online));
  }

  function myRides() {
    if (!user) return [];
    return rides
      .filter(r => r.riderId === user.id)
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return (
    <RideContext.Provider value={{
      rides, pendingRides, activeRide, isOnline, isRefreshing, earnings,
      bookRide, acceptRide, declineRide, startTrip, completeTrip, cancelRide,
      setOnline, myRides, refresh,
    }}>
      {children}
    </RideContext.Provider>
  );
}

export function useRides() {
  const ctx = useContext(RideContext);
  if (!ctx) throw new Error('useRides must be used within RideProvider');
  return ctx;
}
