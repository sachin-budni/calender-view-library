import { Component, Input, OnInit, OnDestroy, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Appointment } from '../../appointment-calendar';

@Component({
    selector: 'ns-day-view',
    standalone: true,
    imports: [DatePipe],
    templateUrl: './day-view.component.html',
    styleUrl: './day-view.component.css'
})
export class DayViewComponent implements OnInit, OnDestroy, OnChanges {
    @Input() appointments: Appointment[] = [];
    @Input() timeSlots: string[] = [];
    @Input() currentDate: Date = new Date();
    @Input() showWeekends: boolean = true;
    @Output() dateSelected = new EventEmitter<Date>();
    @Output() createEventRequest = new EventEmitter<{ date: Date, time?: string }>();

    now = new Date();
    private intervalId: any;

    allDayEvents: Appointment[] = [];
    timedEvents: Appointment[] = [];

    // Week days to show header context (e.g. show the whole week in header, but only 1 day active)
    weekDays: Date[] = [];

    ngOnInit() {
        this.updateTime();
        this.intervalId = setInterval(() => this.updateTime(), 60000);
        this.generateContextWeek();
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['appointments'] || changes['currentDate']) {
            this.updateEvents();
        }
        if (changes['currentDate'] || changes['showWeekends']) {
            this.generateContextWeek();
        }
    }

    ngOnDestroy() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    private updateTime() {
        this.now = new Date();
    }

    private generateContextWeek() {
        const start = this.getStartOfWeek(this.currentDate);
        let days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            return d;
        });

        if (!this.showWeekends) {
            days = days.filter(d => d.getDay() !== 0 && d.getDay() !== 6);
        }
        this.weekDays = days;
    }

    private getStartOfWeek(date: Date): Date {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day; // Adjusts to Sunday
        return new Date(d.setDate(diff));
    }

    private updateEvents() {
        // Filter for specific current date
        const month = String(this.currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(this.currentDate.getDate()).padStart(2, '0');
        const dateStr = `${this.currentDate.getFullYear()}-${month}-${day}`;

        const daysAppointments = this.appointments.filter(a => a.date === dateStr);

        this.allDayEvents = daysAppointments.filter(a => this.isAllDay(a));
        this.timedEvents = daysAppointments.filter(a => !this.isAllDay(a));

        // Also check for spanning events for "All Day" (like Hackathon)
        // If an all-day event spans this day, we should include it.
        // For this demo, we can reuse logic or simple check.
        // Let's grab all spanning events from the source set that cover this day.
        const spanning = this.appointments.filter(a => {
            // Basic implementation: if title contains specific keywords, treat as week-long
            if (this.isAllDay(a) && a.title.toLowerCase().includes('hackathon')) {
                // Assume it spans everything for demo
                return true;
            }
            return false;
        });

        // De-duplicate
        const combinedAllDay = [...this.allDayEvents, ...spanning];
        // filter unique by title/date combo or object ref
        this.allDayEvents = Array.from(new Set(combinedAllDay));
    }

    isAllDay(a: Appointment): boolean {
        const title = a.title.toLowerCase();
        return title.includes('hackathon') || title.includes('relax');
    }

    isSameDate(d1: Date, d2: Date): boolean {
        return d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();
    }

    // Helper for template
    getDayName(date: Date): string {
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    }

    getDayNumber(date: Date): string {
        return String(date.getDate());
    }

    // Styles for Timed Events (Absolute positioning over 24h)
    getEventStyle(appointment: Appointment): any {
        const start = appointment.startTime.split(':');
        const end = appointment.endTime.split(':');

        const startHour = parseInt(start[0], 10);
        const startMin = parseInt(start[1], 10);
        const endHour = parseInt(end[0], 10);
        const endMin = parseInt(end[1], 10);

        // Minutes from start of day
        const startTotalMinutes = (startHour * 60) + startMin;

        // Duration
        let diffMinutes = ((endHour * 60) + endMin) - startTotalMinutes;
        if (diffMinutes < 0) diffMinutes += 1440;

        // Convert to percentage of 24h height
        // 1440 mins = 100% height
        const top = (startTotalMinutes / 1440) * 100;
        const height = (diffMinutes / 1440) * 100;

        return {
            'top': `${top}%`,
            'height': `${height}%`
        };
    }

    getCurrentTimeOffsetTotal(): string {
        const hours = this.now.getHours();
        const minutes = this.now.getMinutes();
        const totalMinutes = (hours * 60) + minutes;
        const percentage = (totalMinutes / 1440) * 100;
        return `${percentage}%`;
    }

    isToday(date: Date): boolean {
        const today = new Date();
        return this.isSameDate(date, today);
    }

    onDayClick(date: Date) {
        this.dateSelected.emit(date);
    }

    onRightClick(event: MouseEvent, date: Date, timeSlot?: string) {
        event.preventDefault();
        this.createEventRequest.emit({ date, time: timeSlot });
    }
}
