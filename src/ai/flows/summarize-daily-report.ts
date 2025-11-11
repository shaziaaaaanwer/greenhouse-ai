'use server';

/**
 * @fileOverview Summarizes the daily report of the greenhouse, highlighting key trends, anomalies, and recommended actions.
 *
 * - summarizeDailyReport - A function that summarizes the daily report.
 * - SummarizeDailyReportInput - The input type for the summarizeDailyReport function.
 * - SummarizeDailyReportOutput - The return type for the summarizeDailyReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeDailyReportInputSchema = z.object({
  dailyReport: z.string().describe('The daily report of the greenhouse.'),
});

export type SummarizeDailyReportInput = z.infer<typeof SummarizeDailyReportInputSchema>;

const SummarizeDailyReportOutputSchema = z.object({
  summary: z.string().describe('The summary of the daily report.'),
});

export type SummarizeDailyReportOutput = z.infer<typeof SummarizeDailyReportOutputSchema>;

export async function summarizeDailyReport(input: SummarizeDailyReportInput): Promise<SummarizeDailyReportOutput> {
  return summarizeDailyReportFlow(input);
}

const summarizeDailyReportPrompt = ai.definePrompt({
  name: 'summarizeDailyReportPrompt',
  input: {schema: SummarizeDailyReportInputSchema},
  output: {schema: SummarizeDailyReportOutputSchema},
  prompt: `You are an expert in summarizing greenhouse reports. Please provide a concise summary of the following daily report, highlighting key trends, anomalies, and recommended actions:\n\nDaily Report:\n{{dailyReport}}`,
});

const summarizeDailyReportFlow = ai.defineFlow(
  {
    name: 'summarizeDailyReportFlow',
    inputSchema: SummarizeDailyReportInputSchema,
    outputSchema: SummarizeDailyReportOutputSchema,
  },
  async input => {
    const {output} = await summarizeDailyReportPrompt(input);
    return output!;
  }
);
