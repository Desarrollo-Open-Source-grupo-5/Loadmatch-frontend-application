import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import { ProfileRequired } from './profile-required';

describe('ProfileRequired', () => {
  let component: ProfileRequired;
  let fixture: ComponentFixture<ProfileRequired>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileRequired],
      providers: [provideTranslateService(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileRequired);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('role', 'SHIPPER');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
