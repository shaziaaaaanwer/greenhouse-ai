'use client';

import { useState, useEffect } from 'react';
import { onSnapshot, query, limit, orderBy, where, getDocs } from '@/lib/firestore-client';
import type { SensorData, AlertData, PredictionData } from '@/lib/types';

type CollectionName = 'sensor_data' | 'alerts' | 'predictions';
type DataType<T extends CollectionName> = T extends 'sensor_data'
  ? SensorData
  : T extends 'alerts'
  ? AlertData
  : PredictionData;

interface UseDataStreamOptions {
  limit?: number;
  timeRange?: '1h' | '6h' | '24h';
}

export function useDataStream<T extends CollectionName>(
  collectionName: T,
  options: UseDataStreamOptions = {}
) {
  const [data, setData] = useState<DataType<T>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const queryConstraints = [orderBy('timestamp', 'desc')];
    if (options.limit) {
      queryConstraints.push(limit(options.limit));
    }
    if (options.timeRange) {
        let startTime = new Date();
        switch(options.timeRange) {
            case '1h': startTime.setHours(startTime.getHours() - 1); break;
            case '6h': startTime.setHours(startTime.getHours() - 6); break;
            case '24h': startTime.setHours(startTime.getHours() - 24); break;
        }
        queryConstraints.push(where('timestamp', '>=', startTime));
    }

    const q = query({ name: collectionName }, ...queryConstraints);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const documents = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as DataType<T>[];
      setData(documents);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [collectionName, options.limit, options.timeRange]);

  return { data, loading };
}

export async function getHistoricalData(collectionName: CollectionName, hours: number) {
    const startTime = new Date();
    startTime.setHours(startTime.getHours() - hours);

    const q = query(
        { name: collectionName }, 
        where('timestamp', '>=', startTime),
        orderBy('timestamp', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const documents = querySnapshot.docs.map(doc => doc.data());
    return documents;
}
