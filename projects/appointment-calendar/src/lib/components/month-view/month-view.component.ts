import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Appointment, CalendarDay } from '../../appointment-calendar';

interface MonthDayObject {
    dayMeta: CalendarDay;
    weekNum: number;
    isFirstOfWeek: boolean;
}

import { DatePipe } from '@angular/common';

@Component({
    selector: 'ns-month-view',
    standalone: true,
    imports: [DatePipe],
    templateUrl: './month-view.component.html',
    styleUrl: './month-view.component.css'
})
export class MonthViewComponent implements OnChanges {
    @Input() appointments: Appointment[] = [];
    @Input() calendarDays: CalendarDay[] = [];
    @Input() currentMonth: number = 0;
    @Input() currentYear: number = 0;

    dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    calendarData: MonthDayObject[] = [];
    shortMonthName: string = '';

    ngOnChanges(changes: SimpleChanges): void {
        this.generateCalendarData();
        const date = new Date(this.currentYear, this.currentMonth, 1);
        this.shortMonthName = date.toLocaleString('default', { month: 'short' });
    }

    private generateCalendarData() {
        this.calendarData = [];
        if (this.calendarDays.length === 0) return;

        let currentWeek = 0;

        this.calendarDays.forEach((dayMeta, index) => {
            const isFirstOfWeek = index % 7 === 0;
            if (isFirstOfWeek) {
                currentWeek = this.getWeekNumber(dayMeta.date);
            }
            this.calendarData.push({
                dayMeta,
                weekNum: currentWeek,
                isFirstOfWeek
            });
        });
    }

    private getWeekNumber(d: Date): number {
        const date = new Date(d.getTime());
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
        const week1 = new Date(date.getFullYear(), 0, 4);
        return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
    }

    getAppointments(date: Date) {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const dateStr = `${date.getFullYear()}-${month}-${day}`;
        return this.appointments.filter(a => a.date === dateStr);
    }
}
