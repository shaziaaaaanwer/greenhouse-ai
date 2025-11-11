import type { CombinedData } from './types';

export function exportToCsv(data: CombinedData[], filename: string) {
  if (data.length === 0) {
    return;
  }

  const headers = ['Timestamp', 'Type', 'Temperature (°C)', 'Humidity (%)', 'Soil Moisture (%)', 'Light Intensity (lux)'];
  const rows = data.map(row => [
    new Date(row.timestamp).toISOString(),
    row.type,
    row.temperature?.toFixed(2) ?? 'N/A',
    row.humidity?.toFixed(2) ?? 'N/A',
    row.soilMoisture?.toFixed(2) ?? 'N/A',
    row.lightIntensity ?? 'N/A',
  ]);

  let csvContent = "data:text/csv;charset=utf-8," 
    + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
