export interface DayEntry {
  day: string;
  date: string;
  hours: string;
}

export interface TimesheetData {
  weekEndingDate: string;
  consultantName: string;
  clientName: string;
  date: string;
  clientManagerName: string;
  clientManagerSignature: string;
  consultantSignature: string;
  signatureDate: string;
  days: DayEntry[];
}

export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export const defaultData: TimesheetData = {
  weekEndingDate: '',
  consultantName: '',
  clientName: '',
  date: '',
  clientManagerName: '',
  clientManagerSignature: '',
  consultantSignature: '',
  signatureDate: '',
  days: WEEKDAYS.map((day) => ({ day, date: '', hours: '' })),
};