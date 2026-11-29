import {BaseAssembler} from '../../shared/infrastructure/base-assembler';
import {Coordinates} from '../../shared/domain/model/coordinates';
import {Dimensions} from '../../shared/domain/model/dimensions';
import {Money} from '../../shared/domain/model/money';
import {AvailableLoad} from '../domain/model/available-load';
import {AvailableLoadResource, AvailableLoadsResponse, NearbyLoadResource, PlatformLoadRequestResource} from './available-loads-response';

/**
 * Maps load request resources to {@link AvailableLoad} read models.
 */
export class AvailableLoadAssembler implements BaseAssembler<AvailableLoad, AvailableLoadResource, AvailableLoadsResponse> {

  /**
   * Converts an AvailableLoadResource to an AvailableLoad read model.
   * @param resource - The resource to convert.
   * @returns The converted AvailableLoad (distance to the carrier not computed yet).
   */
  toEntityFromResource = (resource: AvailableLoadResource): AvailableLoad =>
    new AvailableLoad({
      id: resource.id,
      shipperId: resource.shipperId,
      status: resource.status,
      originDistrict: resource.originDistrict,
      originAddress: resource.originAddress,
      originCoordinates: new Coordinates({latitude: resource.originLat, longitude: resource.originLng}),
      destinationDistrict: resource.destinationDistrict,
      destinationAddress: resource.destinationAddress,
      destinationCoordinates: new Coordinates({latitude: resource.destinationLat, longitude: resource.destinationLng}),
      distanceKm: resource.distanceKm,
      weightKg: resource.weightKg,
      dimensions: resource.dimLengthM === null || resource.dimWidthM === null || resource.dimHeightM === null
        ? null : new Dimensions({lengthM: resource.dimLengthM, widthM: resource.dimWidthM, heightM: resource.dimHeightM}),
      cargoType: resource.cargoType,
      vehicleTypeId: resource.vehicleTypeId,
      offeredRate: new Money({amount: resource.rateAmount, currency: resource.rateCurrency}),
      pickupAt: new Date(resource.pickupAt),
      publishedAt: resource.publishedAt ? new Date(resource.publishedAt) : null,
      urgent: resource.urgent
    });

  fromPlatform = (resource: NearbyLoadResource | PlatformLoadRequestResource): AvailableLoad => {
    const isNearbyResult = 'loadRequestId' in resource;
    const origin = new Coordinates({latitude: resource.originLatitude, longitude: resource.originLongitude});
    const destination = new Coordinates({latitude: resource.destinationLatitude, longitude: resource.destinationLongitude});
    return this.toEntityFromResource({
      id: isNearbyResult ? resource.loadRequestId : resource.id,
      shipperId: resource.shipperId,
      vehicleTypeId: resource.vehicleTypeId,
      originAddress: resource.originAddress,
      originDistrict: resource.originDistrict,
      originLat: origin.latitude,
      originLng: origin.longitude,
      destinationAddress: resource.destinationAddress,
      destinationDistrict: resource.destinationDistrict,
      destinationLat: destination.latitude,
      destinationLng: destination.longitude,
      distanceKm: isNearbyResult ? resource.routeDistanceKm : origin.distanceTo(destination),
      weightKg: resource.weightKg,
      dimLengthM: isNearbyResult ? null : resource.lengthM,
      dimWidthM: isNearbyResult ? null : resource.widthM,
      dimHeightM: isNearbyResult ? null : resource.heightM,
      cargoType: resource.cargoType,
      rateAmount: resource.offeredRateAmount,
      rateCurrency: resource.currency,
      status: isNearbyResult ? 'PUBLISHED' : resource.status,
      pickupAt: resource.pickupAt,
      publishedAt: isNearbyResult ? null : resource.publishedAt,
      urgent: resource.urgent
    });
  };

  /**
   * Converts an AvailableLoad read model back to its resource subset.
   * @param entity - The read model to convert.
   * @returns The converted AvailableLoadResource.
   */
  toResourceFromEntity = (entity: AvailableLoad): AvailableLoadResource =>
    ({
      id: entity.id,
      shipperId: entity.shipperId,
      vehicleTypeId: entity.vehicleTypeId,
      originAddress: entity.originAddress,
      originDistrict: entity.originDistrict,
      originLat: entity.originCoordinates.latitude,
      originLng: entity.originCoordinates.longitude,
      destinationAddress: entity.destinationAddress,
      destinationDistrict: entity.destinationDistrict,
      destinationLat: entity.destinationCoordinates.latitude,
      destinationLng: entity.destinationCoordinates.longitude,
      distanceKm: entity.distanceKm,
      weightKg: entity.weightKg,
      dimLengthM: entity.dimensions?.lengthM ?? null,
      dimWidthM: entity.dimensions?.widthM ?? null,
      dimHeightM: entity.dimensions?.heightM ?? null,
      cargoType: entity.cargoType,
      rateAmount: entity.offeredRate.amount,
      rateCurrency: entity.offeredRate.currency,
      status: entity.status,
      pickupAt: entity.pickupAt.toISOString(),
      publishedAt: entity.publishedAt?.toISOString() ?? null,
      urgent: entity.urgent
    } as AvailableLoadResource);

  /**
   * Converts an AvailableLoadsResponse to an array of AvailableLoad read models.
   * @param response - The API response containing load requests.
   * @returns An array of AvailableLoad read models.
   */
  toEntitiesFromResponse = (response: AvailableLoadsResponse): AvailableLoad[] =>
    response.loadRequests.map(resource => this.toEntityFromResource(resource));
}
