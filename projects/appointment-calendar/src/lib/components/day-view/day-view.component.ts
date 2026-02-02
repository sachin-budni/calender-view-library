import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Appointment } from '../../appointment-calendar';

@Component({
    selector: 'ns-day-view',
    standalone: true,
    imports: [DatePipe],
    templateUrl: './day-view.component.html',
    styleUrl: './day-view.component.css'
})
export class DayViewComponent implements OnInit, OnDestroy {
    @Input() appointments: Appointment[] = [];
    @Input() timeSlots: string[] = [];
    @Input() currentDate: Date = new Date();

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

    // Generate a week of dates centered around current date or just the current week
    get weekDays(): Date[] {
        const start = this.getStartOfWeek(this.currentDate);
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            return d;
        });
    }

    private getStartOfWeek(date: Date): Date {
        const d = new Date(date);
        const day = d.getDay();
        const diff = d.getDate() - day; // Adjusts to Sunday
        return new Date(d.setDate(diff));
    }

    isSameDate(d1: Date, d2: Date): boolean {
        return d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();
    }

    getAppointmentsForDate(date: Date) {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateStr = `${date.getFullYear()}-${month}-${day}`;
        return this.appointments.filter(a => a.date === dateStr);
    }

    isAppointmentInSlot(a: Appointment, slot: string) {
        const aptHour = parseInt(a.time.split(':')[0], 10);
        const slotHour = this.parseSlotHour(slot);
        return aptHour === slotHour;
    }

    isCurrentTimeInSlot(slot: string): boolean {
        // Only show if currentDate is today
        if (!this.isSameDate(this.currentDate, this.now)) return false;

        const currentHour = this.now.getHours();
        const slotHour = this.parseSlotHour(slot);
        return currentHour === slotHour;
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

    getEventStyle(appointment: Appointment): any {
        const start = appointment.startTime.split(':');
        const end = appointment.endTime.split(':');

        const startHour = parseInt(start[0], 10);
        const startMin = parseInt(start[1], 10);
        const endHour = parseInt(end[0], 10);
        const endMin = parseInt(end[1], 10);

        // Grid is rendered by hour slots. The event is placed in the StartHour slot.
        // Top is the minute offset within that hour.
        const top = (startMin / 60) * 100;

        // Height is the total duration in minutes / 60 * 100% (since 100% is 1 hour height)
        const startDate = new Date(0, 0, 0, startHour, startMin);
        const endDate = new Date(0, 0, 0, endHour, endMin);
        const diffMinutes = (endDate.getTime() - startDate.getTime()) / 60000;

        const height = (diffMinutes / 60) * 100;

        return {
            'top': `${top}%`,
            'height': `${height}%`,
            'position': 'absolute',
            'width': '95%'
        };
    }
}
