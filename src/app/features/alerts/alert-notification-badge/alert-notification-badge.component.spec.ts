import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlertNotificationBadgeComponent } from './alert-notification-badge.component';

describe('AlertNotificationBadgeComponent', () => {
  let component: AlertNotificationBadgeComponent;
  let fixture: ComponentFixture<AlertNotificationBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertNotificationBadgeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlertNotificationBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
