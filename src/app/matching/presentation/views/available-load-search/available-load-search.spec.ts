import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { AvailableLoadSearch } from './available-load-search';

describe('AvailableLoadSearch', () => {
  let component: AvailableLoadSearch;
  let fixture: ComponentFixture<AvailableLoadSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvailableLoadSearch],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AvailableLoadSearch);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
