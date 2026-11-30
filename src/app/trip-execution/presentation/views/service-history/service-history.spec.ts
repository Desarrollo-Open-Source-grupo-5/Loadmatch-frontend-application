import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { ServiceHistory } from './service-history';

describe('ServiceHistory', () => {
  let component: ServiceHistory;
  let fixture: ComponentFixture<ServiceHistory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServiceHistory],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ServiceHistory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
