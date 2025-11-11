import { addDoc, collection, getFirestore } from '@/lib/firestore-client';
import type { SensorData } from '@/lib/types';

const db = getFirestore();
const sensorDataCollection = collection(db, 'sensor_data');

let baseTemp = 25;
let baseHumidity = 55;
let baseSoilMoisture = 60;
let baseLightIntensity = 15000;

function getNextValue(current: number, min: number, max: number, maxChange: number): number {
  const change = (Math.random() - 0.5) * maxChange * 2;
  let newValue = current + change;
  if (newValue > max) newValue = max - Math.random() * maxChange;
  if (newValue < min) newValue = min + Math.random() * maxChange;
  return parseFloat(newValue.toFixed(2));
}

export function generateSensorData(): Omit<SensorData, 'id'> {
  baseTemp = getNextValue(baseTemp, 15, 40, 0.5);
  baseHumidity = getNextValue(baseHumidity, 30, 90, 2);
  baseSoilMoisture = getNextValue(baseSoilMoisture, 20, 80, 1);
  baseLightIntensity = getNextValue(baseLightIntensity, 5000, 40000, 500);

  return {
    timestamp: new Date(),
    temperature: baseTemp,
    humidity: baseHumidity,
    soilMoisture: baseSoilMoisture,
    lightIntensity: baseLightIntensity,
  };
}

export async function simulateDataAndAlerts() {
  const newData = generateSensorData();
  await addDoc('sensor_data', newData);
  return newData;
}
