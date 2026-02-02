import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'ns-calendar-header',
    standalone: true,
    templateUrl: './header.component.html',
    styleUrl: './header.component.css'
})
export class HeaderComponent {
    @Input() title: string = '';
    @Input() viewMode: 'day' | 'week' | 'month' = 'month';
    @Input() showWeekends: boolean = true;

    @Output() onToday = new EventEmitter<void>();
    @Output() onPrev = new EventEmitter<void>();
    @Output() onNext = new EventEmitter<void>();
    @Output() onViewChange = new EventEmitter<'day' | 'week' | 'month'>();
    @Output() onToggleWeekends = new EventEmitter<void>();
    @Output() onMenuToggle = new EventEmitter<void>();
}
