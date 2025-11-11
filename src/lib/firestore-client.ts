// This is a mock implementation of Firestore to allow the app to run without a real Firebase backend.
// It simulates the real-time behavior using an in-memory store and a simple event emitter.

import type { SensorData, AlertData, PredictionData } from '@/lib/types';

// In-memory data stores
let sensorDataStore: SensorData[] = [];
let alertDataStore: AlertData[] = [];
let predictionDataStore: PredictionData[] = [];

// Simple event emitter
type Listener = (data: any[]) => void;
const listeners: Record<string, Listener[]> = {
  sensor_data: [],
  alerts: [],
  predictions: [],
};

const emit = (collection: string) => {
  const store = getStore(collection);
  listeners[collection]?.forEach(listener => listener([...store]));
};

const getStore = (collection: string) => {
  switch (collection) {
    case 'sensor_data': return sensorDataStore;
    case 'alerts': return alertDataStore;
    case 'predictions': return predictionDataStore;
    default: return [];
  }
};

const setStore = (collection: string, data: any[]) => {
    switch (collection) {
      case 'sensor_data': sensorDataStore = data as SensorData[]; break;
      case 'alerts': alertDataStore = data as AlertData[]; break;
      case 'predictions': predictionDataStore = data as PredictionData[]; break;
      default: break;
    }
}


// --- Mock Firestore API ---

export const addDoc = async (collectionName: string, data: any) => {
  const store = getStore(collectionName);
  const newDoc = { ...data, id: Date.now().toString() };
  store.unshift(newDoc); // Add to the beginning for easy sorting by time
  setStore(collectionName, store);
  emit(collectionName);
  return { id: newDoc.id };
};

export const getDocs = async (query: { collectionName: string; filters: any[] }) => {
    let data = [...getStore(query.collectionName)];
    
    query.filters.forEach(filter => {
      if (filter.type === 'where' && filter.field === 'timestamp' && filter.op === '>=') {
        data = data.filter(doc => doc.timestamp >= filter.value);
      }
    });

    return {
      docs: data.map(doc => ({
        data: () => doc
      }))
    };
}


export const onSnapshot = (query: { collectionName: string; filters: any[] }, callback: Listener) => {
  const { collectionName, filters } = query;

  const filteredListener = (fullData: any[]) => {
    let data = [...fullData];
    filters.forEach(filter => {
        if (filter.type === 'limit') {
            data = data.slice(0, filter.value);
        }
    });
    const snapshot = {
      docs: data.map(doc => ({
        data: () => doc,
        id: doc.id
      }))
    };
    callback(snapshot as any);
  };

  listeners[collectionName] = [...(listeners[collectionName] || []), filteredListener];
  
  // Initial call
  filteredListener(getStore(collectionName));
  
  // Return an unsubscribe function
  return () => {
    listeners[collectionName] = listeners[collectionName]?.filter(l => l !== filteredListener);
  };
};

export const collection = (db: any, name: string) => ({ name });

export const query = (collectionRef: { name: string }, ...args: any[]) => ({
  collectionName: collectionRef.name,
  filters: args
});

export const where = (field: string, op: string, value: any) => ({ type: 'where', field, op, value });
export const orderBy = (field: string, direction: string = 'asc') => ({ type: 'orderBy', field, direction });
export const limit = (value: number) => ({ type: 'limit', value });
export const getFirestore = () => ({});
export const Timestamp = {
    now: () => new Date(),
}
