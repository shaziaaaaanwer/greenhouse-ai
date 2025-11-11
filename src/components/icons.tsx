import {
  LayoutDashboard,
  BarChart3,
  BrainCircuit,
  Siren,
  FileText,
  History,
  Thermometer,
  Droplets,
  Sprout,
  Sun,
  ChevronLeft,
  ChevronRight,
  Plus,
  Settings,
  User,
  LogOut,
  Moon,
  SunMedium,
  type LucideIcon,
} from 'lucide-react';

export type Icon = LucideIcon;

export const Icons = {
  Dashboard: LayoutDashboard,
  Visualization: BarChart3,
  Predictions: BrainCircuit,
  Alerts: Siren,
  Reports: FileText,
  Logging: History,
  Temperature: Thermometer,
  Humidity: Droplets,
  SoilMoisture: Sprout,
  Light: Sun,
  ChevronLeft,
  ChevronRight,
  Plus,
  Settings,
  User,
  LogOut,
  Moon,
  Sun: SunMedium,
  Logo: (props: React.SVGProps<SVGSVGElement>) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        <path d="M12 22c-2 0-2-2-2-2v-3c0-1.1-.9-2-2-2H4.3c-1.2 0-2.2-1.3-1.8-2.5C3 13.1 3.2 12 4 12h8c2.2 0 4-1.8 4-4V4.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5V8c0 5.5-4.5 10-10 10h-2z" />
    </svg>
  ),
};
