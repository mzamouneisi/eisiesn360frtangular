import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { FichePaie } from '../model/fiche-paie';
import { GenericResponse } from '../model/response/genericResponse';
import { FichePaieService } from './fiche-paie.service';

describe('FichePaieService', () => {
  let service: FichePaieService;
  let httpMock: HttpTestingController;
  const fichePaieUrl = environment.apiUrl + '/fiche-paie/';
  const craUrl = environment.apiUrl + '/cra/';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [FichePaieService]
    });
    service = TestBed.inject(FichePaieService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('findAll should GET the fiche-paie root', () => {
    service.findAll().subscribe();
    const req = httpMock.expectOne(fichePaieUrl);
    expect(req.request.method).toBe('GET');
    req.flush(new GenericResponse());
  });

  it('findById should GET fiche-paie/{id}', () => {
    service.findById(3).subscribe();
    const req = httpMock.expectOne(fichePaieUrl + '3');
    expect(req.request.method).toBe('GET');
    req.flush(new GenericResponse());
  });

  it('findByConsultant should GET without year suffix when year is omitted', () => {
    service.findByConsultant(10).subscribe();
    const req = httpMock.expectOne(fichePaieUrl + 'consultant/10');
    expect(req.request.method).toBe('GET');
    req.flush(new GenericResponse());
  });

  it('findByConsultant should append the year query when provided', () => {
    service.findByConsultant(10, 2024).subscribe();
    const req = httpMock.expectOne(fichePaieUrl + 'consultant/10?year=2024');
    expect(req.request.method).toBe('GET');
    req.flush(new GenericResponse());
  });

  it('save should PUT when the fiche-paie has a positive id', () => {
    const fp = new FichePaie();
    fp.id = 7;
    service.save(fp).subscribe();
    const req = httpMock.expectOne(fichePaieUrl);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toBe(fp);
    req.flush(new GenericResponse());
  });

  it('save should POST when the fiche-paie has no id', () => {
    const fp = new FichePaie();
    service.save(fp).subscribe();
    const req = httpMock.expectOne(fichePaieUrl);
    expect(req.request.method).toBe('POST');
    req.flush(new GenericResponse());
  });

  it('deleteById should DELETE fiche-paie/{id}', () => {
    service.deleteById(4).subscribe();
    const req = httpMock.expectOne(fichePaieUrl + '4');
    expect(req.request.method).toBe('DELETE');
    req.flush(new GenericResponse());
  });

  it('simulateFranceCadreSyntec should POST to the simulate endpoint', () => {
    const fp = new FichePaie();
    service.simulateFranceCadreSyntec(fp).subscribe();
    const req = httpMock.expectOne(fichePaieUrl + 'simulate/france/cadre-syntec');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBe(fp);
    req.flush(new GenericResponse());
  });

  it('generateFromCra should POST as blob to the cra endpoint', () => {
    let blob: Blob | undefined;
    service.generateFromCra(12).subscribe(b => (blob = b));
    const req = httpMock.expectOne(craUrl + 'generate-fiche-paie-from-cra/12');
    expect(req.request.method).toBe('POST');
    expect(req.request.responseType).toBe('blob');
    expect(req.request.body).toBeNull();
    const out = new Blob(['pdf']);
    req.flush(out);
    expect(blob).toBe(out);
  });

  it('generateFromCra should send the payload when provided', () => {
    const fp = new FichePaie();
    service.generateFromCra(12, fp).subscribe();
    const req = httpMock.expectOne(craUrl + 'generate-fiche-paie-from-cra/12');
    expect(req.request.body).toBe(fp);
    req.flush(new Blob(['pdf']));
  });
});
