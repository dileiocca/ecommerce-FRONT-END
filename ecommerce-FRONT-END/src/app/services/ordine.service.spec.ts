import { TestBed } from '@angular/core/testing';

import { OrdineService } from './ordine.service';

describe('Ordine', () => {
  let service: OrdineService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OrdineService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
