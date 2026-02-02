import { Component, signal } from '@angular/core';
import { AppointmentCalendar, Appointment } from 'appointment-calendar';

@Component({
  selector: 'app-root',
  imports: [AppointmentCalendar],
  template: `
    <ns-appointment-calendar 
      [appointments]="appointments" 
      [viewMode]="appViewMode()" 
      [showWeekends]="appShowWeekends()"
      (viewModeChange)="appViewMode.set($event)"
      (showWeekendsChange)="appShowWeekends.set($event)"
      (appointmentCreate)="onAppointmentCreate($event)">
    </ns-appointment-calendar>
  `,
  styleUrl: './app.css'
})
export class App {
  appointments: Appointment[] = [];
  appViewMode = signal<'month' | 'week' | 'day'>('day');
  appShowWeekends = signal(false);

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

    this.appointments = [];
  }

  onAppointmentCreate(event: any) {
    if (event.base && event.repeat) {
      const baseAppt = event.base as Appointment;
      const repeatRule = event.repeat as string;

      const expanded = this.expandRecurrence(baseAppt, repeatRule);
      this.appointments = [...this.appointments, ...expanded];
    } else {
      const appt = event as Appointment;
      if (event.base) this.appointments = [...this.appointments, event.base];
      else this.appointments = [...this.appointments, appt];
    }
  }

  expandRecurrence(base: Appointment, rule: string): Appointment[] {
    if (rule === 'None') return [base];

    const results: Appointment[] = [base];
    const [y, m, d] = base.date.split('-').map(Number);
    let currentDate = new Date(y, m - 1, d);

    let maxCount = 10;

    for (let i = 0; i < maxCount; i++) {
      let nextDate = new Date(currentDate);

      if (rule === 'Daily') {
        nextDate.setDate(nextDate.getDate() + 1);
      } else if (rule.startsWith('Weekly')) {
        nextDate.setDate(nextDate.getDate() + 7);
      } else if (rule.startsWith('Monthly')) {
        nextDate.setMonth(nextDate.getMonth() + 1);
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
