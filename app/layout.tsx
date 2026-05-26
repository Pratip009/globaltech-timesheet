import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Global Tech Services — Weekly Timesheet',
  description: 'Fill, review, and download your weekly timesheet',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
