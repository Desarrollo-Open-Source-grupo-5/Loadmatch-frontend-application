import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { LoadRequestList } from './load-request-list';

describe('LoadRequestList', () => {
  let component: LoadRequestList;
  let fixture: ComponentFixture<LoadRequestList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadRequestList],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(LoadRequestList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
