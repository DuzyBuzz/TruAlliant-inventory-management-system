import { TestBed } from '@angular/core/testing';

import { DevSeedService } from './dev-seed.service';

describe('DevSeedService', () => {
  let service: DevSeedService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DevSeedService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
