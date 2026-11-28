import {BaseResource, BaseResponse} from '../../shared/infrastructure/base-response';
import {CurrencyCode} from '../../shared/domain/model/money';

/**
 * Subset of the `/load-requests` resource read by Matching to build available loads.
 */
export interface AvailableLoadResource extends BaseResource {
  id: string;
  shipperId: string;
  vehicleTypeId: string;
  originAddress: string;
  originDistrict: string;
  originLat: number;
  originLng: number;
  destinationAddress: string;
  destinationDistrict: string;
  destinationLat: number;
  destinationLng: number;
  distanceKm: number;
  weightKg: number;
  dimLengthM: number | null;
  dimWidthM: number | null;
  dimHeightM: number | null;
  cargoType: string;
  rateAmount: number;
  rateCurrency: CurrencyCode;
  status: string;
  pickupAt: string;
  publishedAt: string | null;
  urgent: boolean;
}

/** Fields shared by the platform's nearby search and load request endpoints. */
interface PlatformLoadFields {
  shipperId: string;
  vehicleTypeId: string;
  originAddress: string;
  originDistrict: string;
  originLatitude: number;
  originLongitude: number;
  destinationAddress: string;
  destinationDistrict: string;
  destinationLatitude: number;
  destinationLongitude: number;
  weightKg: number;
  cargoType: string;
  offeredRateAmount: number;
  currency: CurrencyCode;
  pickupAt: string;
  urgent: boolean;
}

export interface NearbyLoadResource extends PlatformLoadFields {
  loadRequestId: string;
  routeDistanceKm: number;
}

export interface PlatformLoadRequestResource extends PlatformLoadFields {
  id: string;
  lengthM: number;
  widthM: number;
  heightM: number;
  status: string;
  publishedAt: string | null;
}

/**
 * Envelope returned by the API for a collection of load requests.
 */
export interface AvailableLoadsResponse extends BaseResponse {
  loadRequests: AvailableLoadResource[];
}
