import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CalendarDay } from '../../appointment-calendar';

@Component({
    selector: 'ns-calendar-sidebar',
    standalone: true,
    templateUrl: './sidebar.component.html',
    styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
    @Input() miniMonthTitle: string = '';
    @Input() miniCalendarDays: CalendarDay[] = [];
    @Input() currentMonth: number = 0;
    @Input() currentYear: number = 0;

    @Output() onPrevMini = new EventEmitter<void>();
    @Output() onNextMini = new EventEmitter<void>();
    @Output() onPrevYear = new EventEmitter<void>();
    @Output() onNextYear = new EventEmitter<void>();
    @Output() onDateSelect = new EventEmitter<Date>();

    isCurrentDay(dayMeta: CalendarDay): boolean {
        return dayMeta.isToday;
    }
}
