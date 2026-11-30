import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { LoadTracking } from './load-tracking';

describe('LoadTracking', () => {
  let component: LoadTracking;
  let fixture: ComponentFixture<LoadTracking>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadTracking],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadTracking);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
