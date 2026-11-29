import {HttpErrorResponse} from '@angular/common/http';
import {Component, computed, DestroyRef, inject, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatProgressBar} from '@angular/material/progress-bar';
import {TranslatePipe} from '@ngx-translate/core';
import {finalize} from 'rxjs';
import {isPlatformId} from '../../../../trip-execution/domain/model/platform-id';
import {ActiveProfileStore} from '../../../../shared/application/active-profile.store';
import {ProfileRequired} from '../../../../shared/presentation/components/profile-required/profile-required';
import {LocalizedDatePipe} from '../../../../shared/presentation/pipes/localized-date.pipe';
import {LocalizedNumberPipe} from '../../../../shared/presentation/pipes/localized-number.pipe';
import {MoneyPipe} from '../../../../shared/presentation/pipes/money.pipe';
import {MatchingStore} from '../../../application/matching.store';

/**
 * Detail of an available load as seen by a carrier before accepting it: route, date, cargo, offered rate and the
 * shipper's rating.
 */
@Component({
  imports: [
    RouterLink,
    MatButton,
    MatIcon,
    MatProgressBar,
    TranslatePipe,
    LocalizedDatePipe,
    LocalizedNumberPipe,
    MoneyPipe,
    ProfileRequired
  ],
  selector: 'app-available-load-detail',
  styleUrl: './available-load-detail.css',
  templateUrl: './available-load-detail.html',
})
export class AvailableLoadDetail {
  private readonly activeProfileStore = inject(ActiveProfileStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly accepting = signal(false);
  protected readonly unvalidatedCarrierError = signal(false);
  protected readonly acceptError = signal<string | null>(null);

  /**
   * Matching store.
   */
  protected readonly store = inject(MatchingStore);

  /**
   * True when a carrier profile is active.
   */
  protected readonly isCarrier = this.activeProfileStore.isCarrier;

  /**
   * Identifier taken from the route, or null when it is not a valid identifier.
   */
  protected readonly loadRequestId: string | null = this.parseId(this.route.snapshot.paramMap.get('id'));

  /**
   * Detail of the consulted load, only when it matches the route (never a previously opened load).
   */
  protected readonly loadDetail = computed(() => {
    const loadDetail = this.store.loadDetail();
    return loadDetail?.loadRequestId === this.loadRequestId ? loadDetail : null;
  });

  protected readonly canUsePlatformAcceptance = computed(() =>
    this.store.isPlatformCarrier() && this.loadRequestId !== null && isPlatformId(this.loadRequestId)
  );

  protected readonly matchingVehicle = computed(() => {
    const load = this.loadDetail();
    const carrierId = this.activeProfileStore.carrierId();
    if (!load || !carrierId) {
      return null;
    }
    return this.store.carrierVehicles().find(vehicle =>
      vehicle.active && vehicle.carrierId === carrierId && vehicle.vehicleTypeId === load.vehicleTypeId
      && vehicle.payloadKg >= load.weightKg
    ) ?? null;
  });

  protected acceptLoad(): void {
    const carrierId = this.activeProfileStore.carrierId();
    const vehicle = this.matchingVehicle();
    if (!this.canUsePlatformAcceptance() || !this.loadRequestId || !carrierId || !vehicle || this.accepting()) {
      return;
    }

    this.accepting.set(true);
    this.unvalidatedCarrierError.set(false);
    this.acceptError.set(null);
    this.store.acceptLoad(this.loadRequestId, carrierId, vehicle.id).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.accepting.set(false))
    ).subscribe({
      next: () => void this.router.navigate(['/carrier/trips']),
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 403) {
          this.unvalidatedCarrierError.set(true);
        } else if (error instanceof HttpErrorResponse && error.status === 409) {
          this.acceptError.set('available-load-detail.unavailable-title');
        } else {
          this.acceptError.set('matching.accept-failed');
        }
      }
    });
  }

  /**
   * Icons of the five rating stars of the shipper (full, half or empty).
   */
  protected readonly shipperStars = computed(() => {
    const average = this.loadDetail()?.shipperReputationAverage ?? 0;
    return [0, 1, 2, 3, 4].map(index => {
      const value = average - index;
      return value >= 0.75 ? 'star' : value >= 0.25 ? 'star_half' : 'star_border';
    });
  });

  /**
   * Creates the view and fetches the load from the API.
   */
  constructor() {
    if (this.loadRequestId !== null && this.isCarrier()) {
      this.store.openLoadDetail(this.loadRequestId);
    }
  }

  /**
   * True when the load cannot be shown: it was taken by another carrier, no longer exists or the route identifier is
   * invalid.
   * @returns Whether the unavailable message is shown.
   */
  protected isUnavailable(): boolean {
    return this.loadRequestId === null || this.store.detailUnavailable();
  }

  /**
   * Parses the route identifier.
   * @param id - Raw route parameter.
   * @returns The numeric identifier, or null when absent or invalid.
   */
  private parseId(id: string | null): string | null {
    return id !== null && id.trim().length > 0 ? id : null;
  }
}
