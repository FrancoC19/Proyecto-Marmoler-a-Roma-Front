import { TestBed } from '@angular/core/testing';

import { GriferiasService } from './griferias-service';

describe('GriferiasService', () => {
  let service: GriferiasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GriferiasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
