import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Appointment } from '../../appointment-calendar';

@Component({
    selector: 'ns-week-view',
    standalone: true,
    imports: [DatePipe],
    templateUrl: './week-view.component.html',
    styleUrl: './week-view.component.css'
})
export class WeekViewComponent implements OnInit, OnDestroy {
    @Input() appointments: Appointment[] = [];
    @Input() timeSlots: string[] = [];
    @Input() weekDays: Date[] = [];

    now = new Date();
    private intervalId: any;

    ngOnInit() {
        // Update time every minute
        this.intervalId = setInterval(() => {
            this.now = new Date();
        }, 60000);
    }

    ngOnDestroy() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }

    getAppointmentsForDate(date: Date) {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateStr = `${date.getFullYear()}-${month}-${day}`;
        return this.appointments.filter(a => a.date === dateStr);
    }

    isAppointmentInSlot(a: Appointment, slot: string) {
        // Parse appointment time (assuming 24h format in Appointment object, e.g. "14:30")
        const aptHour = parseInt(a.time.split(':')[0], 10);
        const slotHour = this.parseSlotHour(slot);
        return aptHour === slotHour;
    }

    isToday(date: Date): boolean {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    }

    isCurrentTimeInSlot(slot: string, columnDate: Date): boolean {
        if (!this.isToday(columnDate)) return false;

        const currentHour = this.now.getHours();
        const slotHour = this.parseSlotHour(slot);
        return currentHour === slotHour;
    }

    getEventStyle(appointment: Appointment): any {
        const start = appointment.startTime.split(':');
        const end = appointment.endTime.split(':');

        const startHour = parseInt(start[0], 10);
        const startMin = parseInt(start[1], 10);
        const endHour = parseInt(end[0], 10);
        const endMin = parseInt(end[1], 10);

        // Total minutes from start of day (00:00)
        const startTotalMinutes = (startHour * 60) + startMin;
        const top = (startTotalMinutes / 1440) * 100;

        // Height relative to full day (1440 mins)
        const startDate = new Date(0, 0, 0, startHour, startMin);
        const endDate = new Date(0, 0, 0, endHour, endMin);
        const diffMinutes = (endDate.getTime() - startDate.getTime()) / 60000;

        const height = (diffMinutes / 1440) * 100;

        return {
            'top': `${top}%`,
            'height': `${height}%`,
            'position': 'absolute',
            'width': '95%',
            'zIndex': '1',
            'left': '2px'
        };
    }

    private parseSlotHour(slot: string): number {
        const [timePart, period] = slot.split(' ');
        let slotHour = parseInt(timePart.split(':')[0], 10);

        if (period === 'PM' && slotHour !== 12) {
            slotHour += 12;
        } else if (period === 'AM' && slotHour === 12) {
            slotHour = 0;
        }
        return slotHour;
    }

    getCurrentTimeOffset(): string {
        const minutes = this.now.getMinutes();
        const percentage = (minutes / 60) * 100;
        return `${percentage}%`;
    }

    // New method for absolute positioning over the entire 24h height
    getCurrentTimeOffsetTotal(): string {
        const hours = this.now.getHours();
        const minutes = this.now.getMinutes();
        const totalMinutes = (hours * 60) + minutes;
        // Total day minutes = 1440. Total height = 100% of the container (which is 1440px or standard)
        // Actually, since we use % in getEventStyle relative to 100% height of 24h container, we do same here.
        const percentage = (totalMinutes / 1440) * 100;
        return `${percentage}%`;
    }

    getAllDayEvents(): Appointment[] {
        // Get all appointments that span multiple days or are all-day events
        // For now, we'll treat appointments without specific times as all-day
        return this.appointments.filter(a => {
            // Check if appointment spans across the current week
            const appointmentDate = new Date(a.date);
            const weekStart = this.weekDays[0];
            const weekEnd = this.weekDays[6];
            return appointmentDate >= weekStart && appointmentDate <= weekEnd;
        });
    }

    getMultiDayEventStyle(event: Appointment): any {
        // Calculate which column(s) this event should span
        const eventDate = new Date(event.date);
        const dayIndex = this.weekDays.findIndex(day =>
            day.getDate() === eventDate.getDate() &&
            day.getMonth() === eventDate.getMonth() &&
            day.getFullYear() === eventDate.getFullYear()
        );

        if (dayIndex === -1) return {};

        // For now, single day events. Multi-day spanning can be enhanced later
        const columnStart = dayIndex + 1; // +1 because grid starts at column 1 (after time label)
        const columnSpan = 1; // Can be calculated based on event duration

        return {
            'grid-column': `${columnStart + 1} / span ${columnSpan}`,
            'position': 'relative'
        };
    }
}
