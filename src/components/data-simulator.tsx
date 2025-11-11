'use client';

import { useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { simulateDataAndAlerts } from '@/lib/simulation';
import { generateAlertMessage } from '@/ai/flows/generate-alert-message';
import { addDoc } from '@/lib/firestore-client';

const SIMULATION_INTERVAL = 3000; // 3 seconds

let isRunning = false;
let lastAlertTimes: { [key: string]: number } = {};
const ALERT_COOLDOWN = 60000 * 5; // 5 minutes

export function DataSimulator() {
  const { toast } = useToast();

  useEffect(() => {
    if (isRunning) return;
    isRunning = true;

    const runSimulation = async () => {
      try {
        const newData = await simulateDataAndAlerts();

        const now = Date.now();
        // Check for alerts
        if (newData.temperature > 35 && (now - (lastAlertTimes['temperature'] || 0)) > ALERT_COOLDOWN) {
          lastAlertTimes['temperature'] = now;
          const alertInput = {
            parameter: 'Temperature',
            value: newData.temperature,
            limit: 35,
            recommendation: 'Activate cooling system or increase ventilation.',
          };
          const { message } = await generateAlertMessage(alertInput);
          toast({ variant: 'destructive', title: 'High Temperature Alert', description: message });
          await addDoc('alerts', { ...alertInput, timestamp: new Date(), message });
        }

        if (newData.humidity < 40 && (now - (lastAlertTimes['humidity'] || 0)) > ALERT_COOLDOWN) {
          lastAlertTimes['humidity'] = now;
          const alertInput = {
            parameter: 'Humidity',
            value: newData.humidity,
            limit: 40,
            recommendation: 'Activate misting system.',
          };
          const { message } = await generateAlertMessage(alertInput);
          toast({ variant: 'destructive', title: 'Low Humidity Alert', description: message });
          await addDoc('alerts', { ...alertInput, timestamp: new Date(), message });
        }
      } catch (error) {
        console.error("Simulation error:", error);
      }
    };

    // Initial run
    runSimulation();

    // Set interval
    const intervalId = setInterval(runSimulation, SIMULATION_INTERVAL);

    // Cleanup
    return () => {
      clearInterval(intervalId);
      isRunning = false;
    };
  }, [toast]);

  return null;
}
