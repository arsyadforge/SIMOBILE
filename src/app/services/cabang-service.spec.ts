import { TestBed } from '@angular/core/testing';
import { CabangService } from './cabang-service';

describe('CabangService', () => {
  let service: CabangService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CabangService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
