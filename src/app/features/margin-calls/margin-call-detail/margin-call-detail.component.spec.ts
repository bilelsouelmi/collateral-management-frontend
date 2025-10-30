import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarginCallDetailComponent } from './margin-call-detail.component';

describe('MarginCallDetailComponent', () => {
  let component: MarginCallDetailComponent;
  let fixture: ComponentFixture<MarginCallDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarginCallDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarginCallDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
