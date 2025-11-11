import type { Timestamp } from "firebase/firestore";

export interface SensorData {
  id: string;
  timestamp: Date;
  temperature: number;
  humidity: number;
  soilMoisture: number;
  lightIntensity: number;
}

export interface PredictionData {
  id: string;
  timestamp: Date;
  temperature: number;
  humidity: number;
}

export interface AlertData {
  id: string;
  timestamp: Date;
  parameter: string;
  value: number;
  message: string;
}

export interface CombinedData {
  id: string;
  timestamp: Date;
  type: 'real' | 'predicted';
  temperature: number | null;
  humidity: number | null;
  soilMoisture: number | null;
  lightIntensity: number | null;
}
