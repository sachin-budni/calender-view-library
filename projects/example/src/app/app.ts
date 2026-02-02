import { Component, signal } from '@angular/core';
import { AppointmentCalendar, Appointment } from 'appointment-calendar';

@Component({
  selector: 'app-root',
  imports: [AppointmentCalendar],
  template: `<ns-appointment-calendar [appointments]="appointments" (appointmentCreate)="onAppointmentCreate($event)"></ns-appointment-calendar>`,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('example');

  appointments: Appointment[] = [];

  constructor() {
    this.generateMockAppointments();
  }

  generateMockAppointments() {
    const today = new Date();

    // Helper to get formatted date string for relative days
    const getDateStr = (offset: number) => {
      const d = new Date(today);
      d.setDate(today.getDate() + offset);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${dd}`;
    };

    const colors = {
      green: { primary: '#137333', secondary: '#e6f4ea' },
      red: { primary: '#c5221f', secondary: '#fce8e6' },
      blue: { primary: '#1967d2', secondary: '#e8f0fe' },
      orange: { primary: '#f9ab00', secondary: '#fef7e0' }
    };

    this.appointments = [
      {
        date: getDateStr(0), // Today
        time: '14:00',
        startTime: '14:00',
        endTime: '15:30',
        title: 'Hackathon 2020',
        color: colors.green
      },
      {
        date: getDateStr(0), // Today
        time: '16:00',
        startTime: '16:00',
        endTime: '18:00',
        title: 'Relax and official arrival beer',
        color: colors.red
      },
      {
        date: getDateStr(1), // Tomorrow
        time: '09:00',
        startTime: '09:00',
        endTime: '11:00',
        title: 'Gantt review + development',
        color: colors.blue
      },
      {
        date: getDateStr(2), // Day after tomorrow
        time: '11:00',
        startTime: '11:00',
        endTime: '12:30',
        title: 'Root Cause ticket bashing',
        color: colors.blue
      },
      {
        date: getDateStr(3),
        time: '14:00',
        startTime: '14:00',
        endTime: '16:00',
        title: 'Pair programming session',
        color: colors.blue
      },
      {
        date: getDateStr(-1), // Yesterday
        time: '10:00',
        startTime: '10:00',
        endTime: '11:00',
        title: 'Sprint Planning',
        color: colors.orange
      },
      {
        date: getDateStr(0),
        time: '10:00',
        startTime: '10:00',
        endTime: '10:30',
        title: 'Team Standup',
        color: colors.blue
      }
    ];
  }

  onAppointmentCreate(event: any) {
    if (event.base && event.repeat) {
      const baseAppt = event.base as Appointment;
      const repeatRule = event.repeat as string;

      const expanded = this.expandRecurrence(baseAppt, repeatRule);
      this.appointments = [...this.appointments, ...expanded];
    } else {
      // Fallback for simple appointment
      const appt = event as Appointment;
      // Check if it's the wrapper or raw
      if (event.base) this.appointments = [...this.appointments, event.base];
      else this.appointments = [...this.appointments, appt];
    }
  }

  expandRecurrence(base: Appointment, rule: string): Appointment[] {
    if (rule === 'None') return [base];

    const results: Appointment[] = [base];
    const [y, m, d] = base.date.split('-').map(Number);
    let currentDate = new Date(y, m - 1, d);

    // Limit to 10 occurrences or 1 year for demo
    let maxCount = 10;

    // Simple parsing logic matching the options generated
    for (let i = 0; i < maxCount; i++) {
      let nextDate = new Date(currentDate);

      if (rule === 'Daily') {
        nextDate.setDate(nextDate.getDate() + 1);
      } else if (rule.startsWith('Weekly')) {
        nextDate.setDate(nextDate.getDate() + 7);
      } else if (rule.startsWith('Monthly')) { // Date or Nth day
        // Simplest: just add 1 month. 
        // Ideally we should match exact day number or Nth day logic.
        // For "Monthly on 13th":
        nextDate.setMonth(nextDate.getMonth() + 1);
        // If date was 31st and next month has 30, it might jump. 
        // But for demo of standard library features, let's keep it simple or use specific logic.

        // Advanced: "Monthly on the 2nd Tuesday" requires recalculation
        // Let's just do simple +1 month for now.
      } else if (rule.startsWith('Yearly')) {
        nextDate.setFullYear(nextDate.getFullYear() + 1);
      } else {
        break;
      }

      currentDate = nextDate;

      // Format
      const ny = currentDate.getFullYear();
      const nm = String(currentDate.getMonth() + 1).padStart(2, '0');
      const nd = String(currentDate.getDate()).padStart(2, '0');
      const dateStr = `${ny}-${nm}-${nd}`;

      results.push({
        ...base,
        date: dateStr
      });
    }

    return results;
  }
}
