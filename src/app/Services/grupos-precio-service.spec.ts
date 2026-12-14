import { TestBed } from '@angular/core/testing';

import { GruposPrecioService } from './grupos-precio-service';

describe('GruposPrecioService', () => {
  let service: GruposPrecioService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GruposPrecioService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
