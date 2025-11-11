# **App Name**: GreenAI Climate

## Core Features:

- Real-time Parameter Simulation: Simulate real-time data streams for temperature, humidity, soil moisture, and light intensity in a greenhouse environment.
- Dashboard Overview: Display a dashboard with real-time updates of key greenhouse parameters via compact cards or widgets.
- Data Visualization: Provide detailed line charts for temperature, humidity, soil moisture, and light intensity over time, sourced from Firestore. Allow users to select time windows.
- AI Prediction: Predict future temperature and humidity using a regression model. Save prediction data with timestamps to Firestore. Overlay the predictions in charts using a distinct style.
- Automated Alerts: Implement real-time monitoring of greenhouse parameters, triggering visual warnings for critical conditions. Use a reasoning tool to avoid false positives.
- Report Generation: Generate a daily summary report with average/min/max values, alert counts, and other greenhouse conditions over the last 24 hours.
- Data Logging: Display a scrollable data table from Firestore with simulated and predicted data, timestamps, and data type. Allow CSV or PDF export.

## Style Guidelines:

- Primary color: Deep forest green (#228B22) to represent growth and nature.
- Background color: Light, desaturated green (#F0FFF0) to create a calm, minimal dashboard environment.
- Accent color: Earthy brown (#8B4513) for highlighting controls and interactive elements, symbolizing the soil.
- Body and headline font: 'Inter', a grotesque-style sans-serif for a modern, machined look suitable for both headlines and body text.
- Use line icons to represent each parameter, ensuring a consistent and clean appearance.
- Design a responsive layout with clear section titles and adequate spacing, optimizing for readability across devices.
- Incorporate subtle transition animations for data updates, giving real-time feedback without being distracting.