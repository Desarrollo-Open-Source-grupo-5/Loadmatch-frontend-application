import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { LoadRequestForm } from './load-request-form';

describe('LoadRequestForm', () => {
  let component: LoadRequestForm;
  let fixture: ComponentFixture<LoadRequestForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadRequestForm],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadRequestForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
