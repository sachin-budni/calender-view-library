import { Component, Input, Output, EventEmitter, signal, computed } from '@angular/core';
import { DayViewComponent } from './components/day-view/day-view.component';
import { WeekViewComponent } from './components/week-view/week-view.component';
import { MonthViewComponent } from './components/month-view/month-view.component';
import { HeaderComponent } from './components/header/header.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

export interface Appointment {
  date: string;
  title: string;
  time: string;
  startTime: string;
  endTime: string;
  color?: {
    primary: string;
    secondary: string;
  };
}

export interface CalendarDay {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

import { EventModalComponent } from './components/event-modal/event-modal.component';

@Component({
  selector: 'ns-appointment-calendar',
  standalone: true,
  imports: [DayViewComponent, WeekViewComponent, MonthViewComponent, HeaderComponent, SidebarComponent, EventModalComponent],
  templateUrl: './appointment-calendar.html',
  styleUrl: './appointment-calendar.css'
})
export class AppointmentCalendar {
  @Input() appointments: Appointment[] = [];
  @Input() set showWeekends(value: boolean) {
    this._showWeekends.set(value);
  }
  get showWeekends() { return this._showWeekends(); }

  @Input() set viewMode(value: 'month' | 'week' | 'day') {
    this._viewMode.set(value);
  }
  get viewMode() { return this._viewMode(); }

  @Output() appointmentCreate = new EventEmitter<Appointment>();
  @Output() viewModeChange = new EventEmitter<'month' | 'week' | 'day'>();
  @Output() showWeekendsChange = new EventEmitter<boolean>();

  _showWeekends = signal(true);
  showSidebar = signal(true);

  // Modal State
  showModal = signal(false);
  modalDate = new Date();
  modalTime = '09:00';

  today = new Date();
  _viewMode = signal<'month' | 'week' | 'day'>('month');
  baseDate = signal(new Date());

  monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  headerTitle = computed(() => {
    const d = this.baseDate();
    const mode = this._viewMode();
    const year = d.getFullYear();
    const month = this.monthNames[d.getMonth()];

    if (mode === 'day') {
      return `${month} ${d.getDate()}, ${year}`;
    }

    if (mode === 'week') {
      // Calculate start and end of week
      const start = new Date(d);
      start.setDate(d.getDate() - d.getDay()); // Sunday
      const end = new Date(start);
      end.setDate(start.getDate() + 6); // Saturday

      const startMonth = this.monthNames[start.getMonth()];
      const endMonth = this.monthNames[end.getMonth()];

      if (start.getMonth() === end.getMonth()) {
        return `${startMonth} ${start.getDate()} - ${end.getDate()}, ${year}`;
      } else {
        // Cross month
        const endYear = end.getFullYear();
        if (year === endYear) {
          return `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}, ${year}`;
        }
        return `${startMonth} ${start.getDate()}, ${year} - ${endMonth} ${end.getDate()}, ${endYear}`;
      }
    }

    // Month view default
    return `${month} ${year}`;
  });

  miniMonthHeader = computed(() => {
    const d = this.baseDate();
    return `${this.monthNames[d.getMonth()]} ${d.getFullYear()}`;
  });

  /* COMMON LOGIC */
  currentMonth = computed(() => this.baseDate().getMonth());
  currentYear = computed(() => this.baseDate().getFullYear());

  calendarDays = computed(() => {
    const d = this.baseDate();
    const year = d.getFullYear();
    const month = d.getMonth();

    // First day of the month
    const firstDayOfMonth = new Date(year, month, 1);
    const dayOfWeek = firstDayOfMonth.getDay(); // 0 (Sun) - 6 (Sat)

    // Calculate start date (go back to Sunday)
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(startDate.getDate() - dayOfWeek);

    const days: CalendarDay[] = [];
    const todayStr = new Date().toDateString();

    // Generate days until the end of the last week of the month
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const endDayOfWeek = lastDayOfMonth.getDay(); // 0 (Sun) - 6 (Sat)
    const daysToAdd = 6 - endDayOfWeek; // Days to reach Saturday

    // Total days needed: days in month + days before start + days after end
    // Actually simpler: iterate from startDate until we pass the calculated end date
    const endDate = new Date(lastDayOfMonth);
    endDate.setDate(endDate.getDate() + daysToAdd);

    // Loop until we reach the day AFTER endDate
    const currentIterDate = new Date(startDate);
    while (currentIterDate <= endDate) {
      const date = new Date(currentIterDate);

      days.push({
        date: date,
        day: date.getDate(),
        isCurrentMonth: date.getMonth() === month,
        isToday: date.toDateString() === todayStr
      });

      currentIterDate.setDate(currentIterDate.getDate() + 1);
    }

    return days;
  });

  miniCalendarDays = computed(() => this.calendarDays());

  resetToToday() {
    this.baseDate.set(new Date());
  }

  prevYear() {
    this.baseDate.update(d => new Date(d.getFullYear() - 1, d.getMonth(), 1));
  }

  nextYear() {
    this.baseDate.update(d => new Date(d.getFullYear() + 1, d.getMonth(), 1));
  }

  prev() {
    this.baseDate.update(d => {
      if (this._viewMode() === 'month') return new Date(d.getFullYear(), d.getMonth() - 1, 1);

      const next = new Date(d);
      if (this._viewMode() === 'week') {
        next.setDate(d.getDate() - 7);
      } else {
        // Day view
        const day = d.getDay();
        if (!this._showWeekends() && day === 1) { // 1 = Monday
          next.setDate(d.getDate() - 3); // Jump to Friday
        } else {
          next.setDate(d.getDate() - 1);
        }
      }
      return next;
    });
  }

  next() {
    this.baseDate.update(d => {
      if (this._viewMode() === 'month') return new Date(d.getFullYear(), d.getMonth() + 1, 1);

      const next = new Date(d);
      if (this._viewMode() === 'week') {
        next.setDate(d.getDate() + 7);
      } else {
        // Day view
        const day = d.getDay();
        if (!this._showWeekends() && day === 5) { // 5 = Friday
          next.setDate(d.getDate() + 3); // Jump to Monday
        } else {
          next.setDate(d.getDate() + 1);
        }
      }
      return next;
    });
  }

  // Correction for the next() method in writes:
  // if day view, next day is +1.

  setDayView() { this.setViewMode('day'); }
  setWeekView() { this.setViewMode('week'); }
  setMonthView() { this.setViewMode('month'); }

  setViewMode(mode: 'day' | 'week' | 'month') {
    this._viewMode.set(mode);
    this.viewModeChange.emit(mode);
  }

  toggleWeekends() {
    const newVal = !this._showWeekends();
    this._showWeekends.set(newVal);
    this.showWeekendsChange.emit(newVal);
  }

  toggleSidebar() {
    this.showSidebar.update(v => !v);
  }

  handleDateSelect(date: Date) {
    this.baseDate.set(date);
    this.setViewMode('day');
  }

  startOfWeek = computed(() => {
    const d = new Date(this.baseDate());
    d.setDate(d.getDate() - d.getDay());
    return d;
  });

  weekDays = computed(() => {
    const start = this.startOfWeek();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  });

  timeSlots = Array.from({ length: 24 }, (_, i) => {
    const hour = i === 0 || i === 12 ? 12 : i % 12;
    const period = i < 12 ? 'AM' : 'PM';
    return `${hour}:00 ${period}`;
  });

  openCreateModal(event: { date: Date, time?: string }) {
    const selectedDate = new Date(event.date);
    const now = new Date();

    if (event.time) {
      // Parse time string "HH:00 AM/PM" to get specific hour
      // Standard format in our app is "9:00 AM"
      const [timePart, period] = event.time.split(' ');
      let [hours, minutes] = timePart.split(':').map(Number);

      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      selectedDate.setHours(hours, minutes, 0, 0);
    } else {
      // If no time specific (Month View), set to end of day? 
      // Or check simply date. 
      // User request: "popup should open only after current date and time"
      // If month view click, usually it implies "start of day" or "selected date".
      // Let's reset ensure we compare apples to apples.
      // If clicking a date without time, let's treat it as checking if that DATE is today or future.
      // If today, check if current time is past... wait. 
      // If I click today in month view, I should probably be able to add an event for LATER today.
      // So let's just make sure the Date itself is not yesterday.

      // If I click today, selectedDate is 00:00 today.
      // now is 14:00 today.
      // selectedDate < now is true.
      // So we should relax the check for "Month View" to just dates.
      const todayZero = new Date(now);
      todayZero.setHours(0, 0, 0, 0);

      const selectedZero = new Date(selectedDate);
      selectedZero.setHours(0, 0, 0, 0);

      if (selectedZero < todayZero) return; // Past date
    }

    // Complete Check
    if (selectedDate < now) {
      // Strictly past
      // Exception: If we just constructed the date from "Day/Week View" click
      // createEventRequest from those views sends specific hour.
      return;
    }

    this.modalDate = event.date;
    this.modalTime = event.time || '09:00';
    this.showModal.set(true);
  }

  onAppointmentSaved(appointment: Appointment) {
    this.appointmentCreate.emit(appointment);
    this.showModal.set(false);
  }
}
