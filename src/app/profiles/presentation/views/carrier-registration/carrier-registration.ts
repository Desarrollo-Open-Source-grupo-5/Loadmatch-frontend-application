import {Component, inject, OnInit, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {HttpErrorResponse} from '@angular/common/http';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {EMPTY, finalize, map, Observable, of, switchMap, tap} from 'rxjs';
import {MatButton, MatIconButton} from '@angular/material/button';
import {MatError, MatFormField, MatLabel, MatSuffix} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatOption, MatSelect} from '@angular/material/select';
import {TranslatePipe} from '@ngx-translate/core';
import {FleetApi} from '../../../../fleet/infrastructure/fleet-api';
import {VehicleType} from '../../../../fleet/domain/model/vehicle-type.entity';
import {SignInCredentials} from '../../../../iam/domain/model/sign-in-credentials';
import {SessionStore} from '../../../../iam/application/session.store';
import {ActiveProfileStore} from '../../../../shared/application/active-profile.store';
import {ProfilesApi} from '../../../infrastructure/profiles-api';

/**
 * Carrier registration view: creates a carrier account and registers its primary vehicle.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButton,
    MatIconButton,
    MatFormField,
    MatLabel,
    MatError,
    MatSuffix,
    MatIcon,
    MatInput,
    MatSelect,
    MatOption,
    MatProgressBar,
    TranslatePipe
  ],
  selector: 'app-carrier-registration',
  styleUrl: './carrier-registration.css',
  templateUrl: './carrier-registration.html',
})
export class CarrierRegistration implements OnInit {
  private readonly router = inject(Router);
  private readonly profilesApi = inject(ProfilesApi);
  private readonly fleetApi = inject(FleetApi);
  private readonly session = inject(SessionStore);
  private readonly profile = inject(ActiveProfileStore);

  protected readonly submitting = signal(false);
  protected readonly passwordVisible = signal(false);
  protected readonly vehicleTypes = signal<VehicleType[]>([]);
  protected readonly errorKey = signal<string | null>(null);
  protected readonly vehicleOnly = signal(inject(ActivatedRoute).snapshot.data['vehicleOnly'] === true);
  protected readonly accountCreated = signal(false);
  protected readonly catalogFailed = signal(false);

  protected readonly personal = new FormGroup({
    email: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.email]}),
    password: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(8)]}),
    firstNames: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)]}),
    lastNames: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)]}),
    dni: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{8}$/)]}),
    licenseNumber: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)]}),
    licenseCategory: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)]}),
    licenseExpirationDate: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    phoneNumber: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{9}$/)]}),
    operatingZone: new FormControl('', {nonNullable: true}),
  });

  protected readonly form = new FormGroup({
    personal: this.personal,
    vehicleTypeId: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
    licensePlate: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^[A-Z0-9]{3}-[0-9]{3}$/i)]
    }),
    brand: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)]}),
    model: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/)]}),
    manufactureYear: new FormControl<number>(new Date().getFullYear(), {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1980), Validators.max(new Date().getFullYear() + 1)]
    }),
    payloadKg: new FormControl<number>(1000, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1)]
    }),
  });

  ngOnInit(): void {
    if (this.vehicleOnly()) {
      this.personal.disable();
    } else if (this.session.currentUser()) {
      void this.router.navigateByUrl(this.session.currentUser()?.role === 'CARRIER' ? '/carrier/available-loads' : '/shipper/dashboard');
      return;
    }
    this.loadTypes();
  }

  protected loadTypes(): void {
    this.catalogFailed.set(false);
    this.fleetApi.getVehicleTypes().subscribe({
      next: types => this.vehicleTypes.set(types),
      error: () => this.catalogFailed.set(true)
    });
  }

  protected togglePasswordVisibility(): void {
    this.passwordVisible.update(visible => !visible);
  }

  protected maxPayload(): number | null {
    return this.vehicleTypes().find(type => type.id === this.form.controls.vehicleTypeId.value)?.maxWeightKg ?? null;
  }

  protected submit(): void {
    if (this.submitting() || (this.accountCreated() && !this.vehicleOnly())) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const vehicle = this.form.getRawValue();
    this.errorKey.set(null);
    this.submitting.set(true);
    this.carrierForRegistration().pipe(
      switchMap(carrierId => this.profilesApi.registerVehicle({
        carrierId,
        vehicleTypeId: vehicle.vehicleTypeId,
        licensePlate: vehicle.licensePlate.toUpperCase(),
        brand: vehicle.brand.trim(),
        model: vehicle.model.trim(),
        manufactureYear: vehicle.manufactureYear,
        payloadKg: vehicle.payloadKg,
      })),
      finalize(() => this.submitting.set(false))
    ).subscribe({
      next: () => void this.router.navigateByUrl('/carrier/available-loads'),
      error: (err: unknown) => {
        const status = err instanceof HttpErrorResponse ? err.status : 0;
        if (this.accountCreated() && !this.vehicleOnly()) {
          this.errorKey.set('carrier-register.error.sign-in');
        } else if (this.vehicleOnly()) {
          this.errorKey.set(status === 409 ? 'carrier-register.error.plate-taken' : 'carrier-register.error.vehicle');
        } else {
          this.errorKey.set(status === 409 ? 'carrier-register.error.duplicate' :
            status === 400 || status === 422 ? 'carrier-register.error.invalid' : 'carrier-register.error.unavailable');
        }
      }
    });
  }

  private carrierForRegistration(): Observable<string> {
    const existingId = this.profile.carrierId();
    if (this.vehicleOnly()) {
      if (!existingId) {
        void this.router.navigateByUrl('/sign-in');
        return EMPTY;
      }
      return of(existingId);
    }

    const personal = this.personal.getRawValue();
    return this.profilesApi.registerCarrier(personal).pipe(
      tap(() => this.accountCreated.set(true)),
      switchMap(carrier => this.session.authenticate(new SignInCredentials(personal)).pipe(
        map(() => {
          this.profile.select({role: 'CARRIER', profileId: carrier.id, displayName: `${carrier.firstNames} ${carrier.lastNames}`});
          this.personal.controls.password.reset();
          this.personal.disable();
          this.vehicleOnly.set(true);
          return carrier.id;
        })
      ))
    );
  }
}
