import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type RideStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
export type PaymentMethod = 'wallet' | 'card' | 'cash';

export interface Ride {
  id: string;
  riderId: string;
  riderName: string;
  pickup: string;
  dropoff: string;
  fareCents: number;
  status: RideStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
  driverName?: string;
  completedAt?: string;
}

interface RideContextType {
  rides: Ride[];
  pendingRides: Ride[];
  activeRide: Ride | null;
  isOnline: boolean;
  earnings: { todayCents: number; weekCents: number; totalTrips: number };
  bookRide: (pickup: string, dropoff: string, fareCents: number, payment: PaymentMethod, riderId: string, riderName: string) => Promise<void>;
  acceptRide: (rideId: string, driverName: string) => Promise<void>;
  declineRide: (rideId: string) => Promise<void>;
  startTrip: (rideId: string) => Promise<void>;
  completeTrip: (rideId: string) => Promise<void>;
  cancelRide: (rideId: string) => Promise<void>;
  setOnline: (online: boolean) => void;
  myRides: (userId: string) => Ride[];
}

const RideContext = createContext<RideContextType | null>(null);
const RIDES_KEY = 'ususu_rides';
const ONLINE_KEY = 'ususu_online';

const seedRides: Ride[] = [
  { id: 's1', riderId: 'seed', riderName: 'Fatou Jallow', pickup: 'Banjul Ferry Terminal', dropoff: 'Senegambia Hotel', fareCents: 45000, status: 'completed', paymentMethod: 'wallet', createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), driverName: 'Ousman Ceesay', completedAt: new Date(Date.now() - 86400000 * 2 + 3600000).toISOString() },
  { id: 's2', riderId: 'seed', riderName: 'Modou Sanneh', pickup: 'Westfield Junction', dropoff: 'Bakau Market', fareCents: 25000, status: 'completed', paymentMethod: 'cash', createdAt: new Date(Date.now() - 86400000).toISOString(), driverName: 'Lamin Touray', completedAt: new Date(Date.now() - 86400000 + 1800000).toISOString() },
  { id: 's3', riderId: 'seed', riderName: 'Adama Jobe', pickup: 'Kololi Beach', dropoff: 'Serrekunda Market', fareCents: 18000, status: 'completed', paymentMethod: 'card', createdAt: new Date(Date.now() - 3600000 * 5).toISOString(), driverName: 'Ebrima Manneh', completedAt: new Date(Date.now() - 3600000 * 4).toISOString() },
];

export function RideProvider({ children }: { children: React.ReactNode }) {
  const [rides, setRides] = useState<Ride[]>([]);
  const [isOnline, setIsOnlineState] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem(RIDES_KEY);
      setRides(stored ? JSON.parse(stored) : seedRides);
      if (!stored) AsyncStorage.setItem(RIDES_KEY, JSON.stringify(seedRides));
      const online = await AsyncStorage.getItem(ONLINE_KEY);
      setIsOnlineState(online === 'true');
    })();
  }, []);

  async function save(updated: Ride[]) {
    setRides(updated);
    await AsyncStorage.setItem(RIDES_KEY, JSON.stringify(updated));
  }

  const activeRide = rides.find(r => r.status === 'accepted' || r.status === 'in_progress') ?? null;
  const pendingRides = rides.filter(r => r.status === 'pending');

  const now = Date.now();
  const todayStr = new Date().toDateString();
  const earnings = {
    todayCents: rides.filter(r => r.status === 'completed' && r.completedAt && new Date(r.completedAt).toDateString() === todayStr).reduce((s, r) => s + r.fareCents, 0),
    weekCents: rides.filter(r => r.status === 'completed' && r.completedAt && now - new Date(r.completedAt).getTime() < 7 * 86400000).reduce((s, r) => s + r.fareCents, 0),
    totalTrips: rides.filter(r => r.status === 'completed').length,
  };

  async function bookRide(pickup: string, dropoff: string, fareCents: number, payment: PaymentMethod, riderId: string, riderName: string) {
    const ride: Ride = { id: Date.now().toString() + Math.random().toString(36).substr(2, 5), riderId, riderName, pickup, dropoff, fareCents, status: 'pending', paymentMethod: payment, createdAt: new Date().toISOString() };
    await save([...rides, ride]);
  }

  async function acceptRide(rideId: string, driverName: string) {
    await save(rides.map(r => r.id === rideId ? { ...r, status: 'accepted' as RideStatus, driverName } : r));
  }

  async function declineRide(rideId: string) {
    await save(rides.map(r => r.id === rideId ? { ...r, status: 'cancelled' as RideStatus } : r));
  }

  async function startTrip(rideId: string) {
    await save(rides.map(r => r.id === rideId ? { ...r, status: 'in_progress' as RideStatus } : r));
  }

  async function completeTrip(rideId: string) {
    await save(rides.map(r => r.id === rideId ? { ...r, status: 'completed' as RideStatus, completedAt: new Date().toISOString() } : r));
  }

  async function cancelRide(rideId: string) {
    await save(rides.map(r => r.id === rideId ? { ...r, status: 'cancelled' as RideStatus } : r));
  }

  function setOnline(online: boolean) {
    setIsOnlineState(online);
    AsyncStorage.setItem(ONLINE_KEY, String(online));
  }

  function myRides(userId: string) {
    return rides.filter(r => r.riderId === userId).reverse();
  }

  return (
    <RideContext.Provider value={{ rides, pendingRides, activeRide, isOnline, earnings, bookRide, acceptRide, declineRide, startTrip, completeTrip, cancelRide, setOnline, myRides }}>
      {children}
    </RideContext.Provider>
  );
}

export function useRides() {
  const ctx = useContext(RideContext);
  if (!ctx) throw new Error('useRides must be used within RideProvider');
  return ctx;
}
