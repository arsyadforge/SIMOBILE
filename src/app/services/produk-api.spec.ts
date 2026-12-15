import { TestBed } from '@angular/core/testing';
import { ProdukApi } from './produk-api';

describe('ProdukApi', () => {
  let service: ProdukApi;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProdukApi);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
