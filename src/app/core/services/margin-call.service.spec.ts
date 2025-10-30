import { TestBed } from '@angular/core/testing';

import { MarginCallService } from './margin-call.service';

describe('MarginCallService', () => {
  let service: MarginCallService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MarginCallService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
