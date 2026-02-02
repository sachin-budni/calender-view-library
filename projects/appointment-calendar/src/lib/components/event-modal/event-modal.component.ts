import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Appointment } from '../../appointment-calendar';

@Component({
    selector: 'ns-event-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './event-modal.component.html',
    styleUrl: './event-modal.component.css'
})
export class EventModalComponent {
    @Input() initialDate: Date = new Date();
    @Input() initialTime: string = '09:00';
    @Output() close = new EventEmitter<void>();
    @Output() save = new EventEmitter<any>(); // Emit any to include recurrence metadata

    title = 'New event';
    startDate: string = '';
    startTimeStr: string = '09:00';
    endDate: string = '';
    endTimeStr: string = '10:00';

    // Custom color input
    colorPalette = [
        { primary: '#137333', secondary: '#e6f4ea', name: 'Green' },
        { primary: '#c5221f', secondary: '#fce8e6', name: 'Red' },
        { primary: '#1967d2', secondary: '#e8f0fe', name: 'Blue' },
        { primary: '#f9ab00', secondary: '#fef7e0', name: 'Orange' }
    ];
    selectedColorObj: any = this.colorPalette[2];
    customPrimaryColor: string = '#000000';

    // Repeat Logic
    repeatOptions: string[] = ['None'];
    selectedRepeat: string = 'None';

    dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    ngOnInit() {
        this.startDate = this.formatDate(this.initialDate);
        this.endDate = this.formatDate(this.initialDate);
        this.startTimeStr = this.initialTime;

        // Auto calculate end time + 1 hour
        const [h, m] = this.initialTime.split(':').map(Number);
        const endH = (h + 1) % 24;
        this.endTimeStr = `${String(endH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

        this.generateRepeatOptions();
    }

    generateRepeatOptions() {
        const d = new Date(this.startDate + 'T00:00:00');
        // Note: parsing from string YYYY-MM-DD might be local or UTC depending on browser, 
        // but 'T00:00:00' usually helps force local if input is YYYY-MM-DD.
        // Actually, let's safe parse.
        const [y, m, day] = this.startDate.split('-').map(Number);
        const date = new Date(y, m - 1, day);

        const dayName = this.dayNames[date.getDay()];
        const dayNum = date.getDate();
        const monthName = this.monthNames[date.getMonth()];

        // Calculate nth weekday (e.g., 2nd Tuesday)
        // nth = ceil(dayNum / 7)
        const n = Math.ceil(dayNum / 7);
        const nthStr = this.getOrdinal(n);

        // Options
        this.repeatOptions = [
            'None',
            'Daily',
            `Weekly on ${dayName}`,
            `Monthly on ${dayNum}${this.getOrdinalSuffix(dayNum)}`, // 13th
            `Yearly on ${this.getOrdinalSuffix(dayNum)} of ${monthName}`, // 13th of October -> Wait, image says "Yearly on 13th of October"
            `Monthly on the ${nthStr} ${dayName}`,
            `Yearly on the ${nthStr} ${dayName} of ${monthName}`
        ];
        this.selectedRepeat = 'None';
    }

    getOrdinal(n: number): string {
        const map = ['first', 'second', 'third', 'fourth', 'fifth'];
        return map[n - 1] || 'last';
    }

    getOrdinalSuffix(i: number): string {
        const j = i % 10,
            k = i % 100;
        if (j == 1 && k != 11) {
            return "st";
        }
        if (j == 2 && k != 12) {
            return "nd";
        }
        if (j == 3 && k != 13) {
            return "rd";
        }
        return "th";
    }

    // When start date changes, regenerate repeat options
    onDateChange() {
        this.generateRepeatOptions();
    }

    onSave() {
        // Construct Appointment object
        // If Selected Color Obj is custom/undefined, we use customPrimaryColor
        // Since we don't have a secondary generator, we'll just use light opacity or same.
        let color = { ...this.selectedColorObj };

        // If user picked a custom color via input (we will add logic to set selectedColorObj to proper structure)

        const appointment: Appointment = {
            title: this.title,
            date: this.startDate,
            time: this.startTimeStr,
            startTime: this.startTimeStr,
            endTime: this.endTimeStr,
            color: color
        };

        this.save.emit({
            base: appointment,
            repeat: this.selectedRepeat
        });
    }

    onCustomColorChange(color: string) {
        // Generate a lighter version for background
        this.selectedColorObj = {
            primary: color,
            secondary: color + '1A' // 10% opacity hex
        };
    }

    formatDate(d: Date): string {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${dd}`;
    }
}
