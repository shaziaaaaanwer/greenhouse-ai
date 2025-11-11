import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-daily-report.ts';
import '@/ai/flows/generate-alert-message.ts';