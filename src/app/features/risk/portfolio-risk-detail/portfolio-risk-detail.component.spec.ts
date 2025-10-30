import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PortfolioRiskDetailComponent } from './portfolio-risk-detail.component';

describe('PortfolioRiskDetailComponent', () => {
  let component: PortfolioRiskDetailComponent;
  let fixture: ComponentFixture<PortfolioRiskDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PortfolioRiskDetailComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PortfolioRiskDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
