import { ComponentFixture, TestBed } from '@angular/core/testing';
import {provideTranslateService} from '@ngx-translate/core';
import {provideRouter} from '@angular/router';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import { ProfileChooser } from './profile-chooser';

describe('ProfileChooser', () => {
  let component: ProfileChooser;
  let fixture: ComponentFixture<ProfileChooser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileChooser],
      providers: [provideTranslateService(), provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileChooser);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
