import {formatDate} from '@angular/common';
import {BaseAssembler} from '../../shared/infrastructure/base-assembler';
import {Coordinates} from '../../shared/domain/model/coordinates';
import {Dimensions} from '../../shared/domain/model/dimensions';
import {Money} from '../../shared/domain/model/money';
import {LoadRequest} from '../domain/model/load-request.entity';
import {Location} from '../domain/model/location';
import {Route} from '../domain/model/route';
import {LoadRequestResource, LoadRequestsResponse} from './load-requests-response';

/**
 * Maps load request entities to and from the flat API resource.
 */
export class LoadRequestAssembler implements BaseAssembler<LoadRequest, LoadRequestResource, LoadRequestsResponse> {

  /**
   * Converts a LoadRequestResource to a LoadRequest entity, rebuilding its value objects.
   * @param resource - The resource to convert.
   * @returns The converted LoadRequest entity.
   */
  toEntityFromResource = (resource: LoadRequestResource): LoadRequest => {
    const originCoords = new Coordinates({
      latitude: resource.originLatitude ?? resource.originLat ?? 0,
      longitude: resource.originLongitude ?? resource.originLng ?? 0
    });
    const destCoords = new Coordinates({
      latitude: resource.destinationLatitude ?? resource.destinationLat ?? 0,
      longitude: resource.destinationLongitude ?? resource.destinationLng ?? 0
    });
    return new LoadRequest({
      id: resource.id,
      shipperId: resource.shipperId,
      vehicleTypeId: resource.vehicleTypeId,
      route: new Route({
        origin: new Location({
          address: resource.originAddress,
          district: resource.originDistrict,
          coordinates: originCoords
        }),
        destination: new Location({
          address: resource.destinationAddress,
          district: resource.destinationDistrict,
          coordinates: destCoords
        }),
        distanceKm: resource.distanceKm ?? originCoords.distanceTo(destCoords)
      }),
      weightKg: resource.weightKg,
      dimensions: new Dimensions({
        lengthM: resource.lengthM ?? resource.dimLengthM ?? 0,
        widthM: resource.widthM ?? resource.dimWidthM ?? 0,
        heightM: resource.heightM ?? resource.dimHeightM ?? 0
      }),
      cargoType: resource.cargoType,
      offeredRate: new Money({
        amount: resource.offeredRateAmount ?? resource.rateAmount ?? 0,
        currency: resource.currency ?? resource.rateCurrency ?? 'PEN'
      }),
      status: resource.status,
      pickupAt: new Date(resource.pickupAt),
      createdAt: resource.createdAt ? new Date(resource.createdAt) : null,
      publishedAt: resource.publishedAt ? new Date(resource.publishedAt) : null,
      urgent: resource.urgent,
      cancellationReason: resource.cancellationReason ?? null
    });
  };

  /**
   * Converts a LoadRequest entity to a LoadRequestResource.
   * @param entity - The entity to convert.
   * @returns The converted LoadRequestResource.
   */
  toResourceFromEntity = (entity: LoadRequest): LoadRequestResource =>
    ({
      id: entity.id,
      shipperId: entity.shipperId,
      vehicleTypeId: entity.vehicleTypeId,
      originAddress: entity.route.origin.address,
      originDistrict: entity.route.origin.district,
      originLatitude: entity.route.origin.coordinates.latitude,
      originLongitude: entity.route.origin.coordinates.longitude,
      destinationAddress: entity.route.destination.address,
      destinationDistrict: entity.route.destination.district,
      destinationLatitude: entity.route.destination.coordinates.latitude,
      destinationLongitude: entity.route.destination.coordinates.longitude,
      weightKg: entity.weightKg,
      lengthM: entity.dimensions.lengthM,
      widthM: entity.dimensions.widthM,
      heightM: entity.dimensions.heightM,
      cargoType: entity.cargoType,
      offeredRateAmount: entity.offeredRate.amount,
      currency: entity.offeredRate.currency,
      status: entity.status,
      // The platform expects the local pickup time without an offset (LocalDateTime).
      pickupAt: formatDate(entity.pickupAt, "yyyy-MM-dd'T'HH:mm:ss", 'en-US'),
      urgent: entity.urgent,
      cancellationReason: entity.cancellationReason
    } as LoadRequestResource);

  /**
   * Converts a LoadRequestsResponse to an array of LoadRequest entities.
   * @param response - The API response containing load requests.
   * @returns An array of LoadRequest entities.
   */
  toEntitiesFromResponse = (response: LoadRequestsResponse): LoadRequest[] =>
    response.loadRequests.map(resource => this.toEntityFromResource(resource));
}
