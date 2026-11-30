import { Routes } from '@angular/router';
import {Home} from './shared/presentation/views/home/home';
import {authGuard} from './iam/presentation/guards/auth.guard';
import {roleGuard} from './iam/presentation/guards/role.guard';

const about = () => import('./shared/presentation/views/about/about')
  .then(m => m.About);
const pageNotFound = () => import('./shared/presentation/views/page-not-found/page-not-found')
  .then(m => m.PageNotFound);
const freightPublishingRoutes = () =>
  import('./freight-publishing/presentation/freight-publishing.routes').then(m => m.freightPublishingRoutes);
const matchingRoutes = () =>
  import('./matching/presentation/matching.routes').then(m => m.matchingRoutes);
const tripExecutionShipperRoutes = () =>
  import('./trip-execution/presentation/trip-execution.routes').then(m => m.tripExecutionShipperRoutes);
const tripExecutionCarrierRoutes = () =>
  import('./trip-execution/presentation/trip-execution.routes').then(m => m.tripExecutionCarrierRoutes);
const iamRoutes = () =>
  import('./iam/presentation/iam.routes').then(m => m.iamRoutes);
const documentsRoutes = () =>
  import('./documents/presentation/documents.routes').then(m => m.documentsRoutes);
const shipperRatingRoutes = () =>
  import('./rating/presentation/rating.routes').then(m => m.shipperRatingRoutes);
const carrierRatingRoutes = () =>
  import('./rating/presentation/rating.routes').then(m => m.carrierRatingRoutes);
const shipperPaymentRoutes = () =>
  import('./payment/presentation/payment.routes').then(m => m.shipperPaymentRoutes);
const shipperRegistration = () =>
  import('./profiles/presentation/views/shipper-registration/shipper-registration').then(m => m.ShipperRegistration);
const carrierRegistration = () =>
  import('./profiles/presentation/views/carrier-registration/carrier-registration').then(m => m.CarrierRegistration);

const baseTitle = 'LoadMatch';

/**
 * Application routes.
 */
export const routes: Routes = [
  { path: 'home',     component: Home, title: `${baseTitle} - Home` },
  { path: 'about',    loadComponent: about, title: `${baseTitle} - About` },
  { path: '', redirectTo: '/sign-in', pathMatch: 'full' },
  { path: 'register/shipper', loadComponent: shipperRegistration, title: `${baseTitle} - Register Shipper` },
  { path: 'register/carrier', loadComponent: carrierRegistration, title: `${baseTitle} - Register Carrier` },
  { path: '',         loadChildren: iamRoutes },
  { path: 'shipper',  canActivate: [authGuard, roleGuard('SHIPPER')], children: [
    { path: '', loadChildren: freightPublishingRoutes },
    { path: '', loadChildren: tripExecutionShipperRoutes },
    { path: '', loadChildren: shipperPaymentRoutes },
    { path: '', loadChildren: shipperRatingRoutes },
  ] },
  { path: 'carrier',  canActivate: [authGuard, roleGuard('CARRIER')], children: [
    { path: 'register-vehicle', loadComponent: carrierRegistration, data: {vehicleOnly: true}, title: `${baseTitle} - Register Vehicle` },
    { path: '', loadChildren: matchingRoutes },
    { path: '', loadChildren: tripExecutionCarrierRoutes },
    { path: '', loadChildren: documentsRoutes },
    { path: '', loadChildren: carrierRatingRoutes },
  ] },
  { path: '**',       loadComponent: pageNotFound, title: `${baseTitle} - Page not found` },
];
