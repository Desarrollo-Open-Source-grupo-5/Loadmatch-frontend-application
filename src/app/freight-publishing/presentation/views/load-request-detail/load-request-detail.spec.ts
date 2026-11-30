import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { LoadRequestDetail } from './load-request-detail';

describe('LoadRequestDetail', () => {
  let component: LoadRequestDetail;
  let fixture: ComponentFixture<LoadRequestDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadRequestDetail],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadRequestDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
