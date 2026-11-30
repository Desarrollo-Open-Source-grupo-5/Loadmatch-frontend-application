import {Component, computed, inject, input, linkedSignal, output, signal} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatOption, MatSelect} from '@angular/material/select';
import {TranslatePipe} from '@ngx-translate/core';
import {finalize} from 'rxjs';
import {TripExecutionStore} from '../../../application/trip-execution.store';
import {Trip} from '../../../domain/model/trip.entity';
import {CARRIER_PROGRESS, TripStatus} from '../../../domain/model/trip-status';

@Component({
  selector: 'app-trip-progress',
  imports: [MatButton, MatFormField, MatLabel, MatInput, MatOption, MatSelect, TranslatePipe],
  templateUrl: './trip-progress.html',
  styles: [`
    form { display: grid; gap: .75rem; margin-block: 1rem; }
    button { justify-self: start; }
    [role=alert] { color: var(--mat-sys-error); }
  `]
})
export class TripProgress {
  readonly trip = input.required<Trip>();
  readonly updated = output<TripStatus>();
  readonly refreshNeeded = output<void>();
  private readonly store = inject(TripExecutionStore);
  protected readonly options = computed(() => CARRIER_PROGRESS[this.trip().status]);
  protected readonly selected = linkedSignal(() => this.options()[0]);
  protected readonly evidence = signal('');
  protected readonly saving = signal(false);
  protected readonly failed = signal(false);

  protected save(event: SubmitEvent): void {
    event.preventDefault();
    const target = this.selected();
    if (this.saving() || !this.options().includes(target)) return;
    const evidence = target === 'DELIVERED' ? this.evidence().trim() : undefined;
    if (target === 'DELIVERED' && !evidence) return;
    this.saving.set(true);
    this.failed.set(false);
    this.store.updateStatus(this.trip().id, target, evidence).pipe(
      finalize(() => this.saving.set(false))
    ).subscribe({
      next: trip => {
        this.evidence.set('');
        this.updated.emit(trip.status);
      },
      error: () => {
        this.failed.set(true);
        this.refreshNeeded.emit();
      }
    });
  }
}
