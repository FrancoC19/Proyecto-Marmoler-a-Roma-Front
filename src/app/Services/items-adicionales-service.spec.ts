import { TestBed } from '@angular/core/testing';

import { ItemsAdicionalesService } from '../Services/items-adicionales-service';

describe('ItemsAdicionalesService', () => {
  let service: ItemsAdicionalesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ItemsAdicionalesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
