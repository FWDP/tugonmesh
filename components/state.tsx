'use client';
import { createContext, useContext, useSyncExternalStore } from 'react';
import { simulation, type Action } from '@/lib/simulation';
import { readThresholds, readStationThresholds } from '@/lib/environment';
import type { DemoData } from '@/lib/fixtures';

const key = 'tugonmesh.demo.v1';
let snapshot = simulation.seed;
let loaded = false;
const listeners = new Set<() => void>();
function read() {
  try {
    const raw = localStorage.getItem(key);
    const data: Partial<DemoData> | null = raw ? JSON.parse(raw) : null;
    return data &&
      Array.isArray(data.events) &&
      Array.isArray(data.incidents) &&
      Array.isArray(data.missions) &&
      Array.isArray(data.activity)
      ? ({
          ...data,
          thresholds: readThresholds(data.thresholds),
          stationThresholds: readStationThresholds(data.stationThresholds),
        } as DemoData)
      : simulation.seed;
  } catch {
    return simulation.seed;
  }
}
function getSnapshot() {
  if (!loaded) {
    snapshot = read();
    loaded = true;
  }
  return snapshot;
}
function notify() {
  listeners.forEach((listener) => listener());
}
function storage(e: StorageEvent) {
  if (e.key === key || e.key === null) {
    snapshot = read();
    notify();
  }
}
function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('storage', storage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener('storage', storage);
      loaded = false;
    }
  };
}
function dispatch(action: Action) {
  getSnapshot();
  snapshot = simulation.apply(snapshot, action, new Date().toISOString());
  try {
    localStorage.setItem(key, JSON.stringify(snapshot));
  } catch {
    /* Keep the current demo usable in memory. */
  }
  notify();
}
const Context = createContext({ data: simulation.seed, dispatch });
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const data = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => simulation.seed,
  );
  return (
    <Context.Provider value={{ data, dispatch }}>{children}</Context.Provider>
  );
}
export const useDemo = () => useContext(Context);
