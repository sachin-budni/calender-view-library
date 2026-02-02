import { Component, signal } from '@angular/core';
import { AppointmentCalendar, Appointment } from 'appointment-calendar';

@Component({
  selector: 'app-root',
  imports: [AppointmentCalendar],
  templateUrl: './app.html',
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

    this.appointments = [
      {
        date: getDateStr(0), // Today
        time: '14:00',
        startTime: '14:00',
        endTime: '15:30',
        title: 'Hackathon 2020'
      },
      {
        date: getDateStr(0), // Today
        time: '16:00',
        startTime: '16:00',
        endTime: '18:00',
        title: 'Relax and official arrival beer'
      },
      {
        date: getDateStr(1), // Tomorrow
        time: '09:00',
        startTime: '09:00',
        endTime: '11:00',
        title: 'Gantt review + development'
      },
      {
        date: getDateStr(2), // Day after tomorrow
        time: '11:00',
        startTime: '11:00',
        endTime: '12:30',
        title: 'Root Cause ticket bashing'
      },
      {
        date: getDateStr(3),
        time: '14:00',
        startTime: '14:00',
        endTime: '16:00',
        title: 'Pair programming session'
      },
      {
        date: getDateStr(-1), // Yesterday
        time: '10:00',
        startTime: '10:00',
        endTime: '11:00',
        title: 'Sprint Planning'
      },
      {
        date: getDateStr(0),
        time: '10:00',
        startTime: '10:00',
        endTime: '10:30',
        title: 'Team Standup'
      }
    ];
  }
}
