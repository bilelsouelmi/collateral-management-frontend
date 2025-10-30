import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MarginCallListComponent } from './margin-call-list.component';

describe('MarginCallListComponent', () => {
  let component: MarginCallListComponent;
  let fixture: ComponentFixture<MarginCallListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarginCallListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MarginCallListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
