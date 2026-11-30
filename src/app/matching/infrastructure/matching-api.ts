import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../../environments/environment';
import {isPlatformId} from '../../trip-execution/domain/model/platform-id';
import {forkJoin, map, Observable} from 'rxjs';
import {Coordinates} from '../../shared/domain/model/coordinates';
import {BaseApi} from '../../shared/infrastructure/base-api';
import {AvailableLoad} from '../domain/model/available-load';
import {CarrierVehicle} from '../domain/model/carrier-vehicle';
import {LoadDetail} from '../domain/model/load-detail';
import {VehicleTypeReference} from '../domain/model/vehicle-type-reference';
import {AvailableLoadsApiEndpoint} from './available-loads-api-endpoint';
import {AvailableLoadAssembler} from './available-load-assembler';
import {NearbyLoadResource, PlatformLoadRequestResource} from './available-loads-response';
import {CarrierVehiclesApiEndpoint} from './carrier-vehicles-api-endpoint';
import {ShipperReferencesApiEndpoint} from './shipper-references-api-endpoint';
import {VehicleTypeReferencesApiEndpoint} from './vehicle-type-references-api-endpoint';

/**
 * Infrastructure facade for the Matching context.
 */
@Injectable({providedIn: 'root'})
export class MatchingApi extends BaseApi {
  private readonly http = inject(HttpClient);
  private readonly availableLoadsEndpoint = new AvailableLoadsApiEndpoint(this.http);
  private readonly carrierVehiclesEndpoint = new CarrierVehiclesApiEndpoint(this.http);
  private readonly vehicleTypeReferencesEndpoint = new VehicleTypeReferencesApiEndpoint(this.http);
  private readonly shipperReferencesEndpoint = new ShipperReferencesApiEndpoint(this.http);
  private readonly platformUrl = environment.platformApiBaseUrl;
  private readonly platformVehicles = new CarrierVehiclesApiEndpoint(this.http, this.platformUrl);
  private readonly platformVehicleTypes = new VehicleTypeReferencesApiEndpoint(this.http, this.platformUrl);
  private readonly platformShippers = new ShipperReferencesApiEndpoint(this.http, this.platformUrl);
  private readonly loadAssembler = new AvailableLoadAssembler();

  /**
   * Retrieves available loads around a signed-in carrier's selected location.
   */
  getAvailableLoads(origin: Coordinates, radiusKm: number | null, carrierId: string | null): Observable<AvailableLoad[]> {
    if (!carrierId || !isPlatformId(carrierId)) {
      return this.availableLoadsEndpoint.getPublished();
    }
    return this.http.get<NearbyLoadResource[]>(`${this.platformUrl}/available-loads`, {
      params: {latitude: origin.latitude, longitude: origin.longitude, radiusKm: radiusKm ?? 500}
    }).pipe(map(loads => loads.map(this.loadAssembler.fromPlatform)));
  }

  /**
   * Retrieves the vehicles of a carrier.
   * @param carrierId - Carrier identifier.
   * @returns Stream with the carrier's vehicles.
   */
  getCarrierVehicles = (carrierId: string): Observable<CarrierVehicle[]> =>
    (isPlatformId(carrierId) ? this.platformVehicles : this.carrierVehiclesEndpoint).getAll({carrierId});

  /**
   * Retrieves the vehicle type catalog.
   * @returns Stream with the vehicle type references.
   */
  getVehicleTypes = (carrierId: string | null): Observable<VehicleTypeReference[]> =>
    (carrierId && isPlatformId(carrierId) ? this.platformVehicleTypes : this.vehicleTypeReferencesEndpoint).getAll();

  /**
   * Retrieves a load request fresh from the API, whatever its status, so the caller can check it is still available.
   * @param id - Load request identifier.
   * @returns Stream with the load.
   */
  getLoadById = (id: string): Observable<AvailableLoad> =>
    isPlatformId(id)
      ? this.http.get<PlatformLoadRequestResource>(
          `${this.platformUrl}${environment.platformProviderLoadRequestsEndpointPath}/${id}`
        ).pipe(map(this.loadAssembler.fromPlatform))
      : this.availableLoadsEndpoint.getById(id);

  acceptLoad(loadRequestId: string, carrierId: string, vehicleId: string): Observable<unknown> {
    return this.http.post(`${this.platformUrl}${environment.platformProviderTripsEndpointPath}`, {
      loadRequestId, carrierId, vehicleId
    });
  }

  /**
   * Composes the detail of a load with its shipper (`/shippers`) and the name of the required vehicle type
   * (`/vehicle-types`).
   * @param load - Load read with {@link getLoadById}.
   * @param carrierLocation - Location selected by the carrier, or null when unknown.
   * @returns Stream with the load detail.
   */
  getLoadDetail = (load: AvailableLoad, carrierLocation: Coordinates | null): Observable<LoadDetail> =>
    forkJoin({
      shipper: (isPlatformId(load.id) ? this.platformShippers : this.shipperReferencesEndpoint).getById(load.shipperId),
      vehicleTypeName: isPlatformId(load.id)
        ? this.platformVehicleTypes.getAll().pipe(map(types => types.find(type => type.id === load.vehicleTypeId)?.name ?? ''))
        : this.vehicleTypeReferencesEndpoint.getById(load.vehicleTypeId).pipe(map(type => type.name))
    }).pipe(
      map(({shipper, vehicleTypeName}) => LoadDetail.from(load, shipper, vehicleTypeName, carrierLocation))
    );
}
