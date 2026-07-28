import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { GenericResponse } from '../model/response/genericResponse';
import { SupportService } from './support.service';

describe('SupportService', () => {
  let service: SupportService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.apiUrl + '/support/';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SupportService]
    });
    service = TestBed.inject(SupportService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('findAll should GET the support root', () => {
    const resp = new GenericResponse();
    let received: GenericResponse | undefined;
    service.findAll().subscribe(r => (received = r));
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush(resp);
    expect(received).toBe(resp);
  });

  it('findMyTickets should GET support/my', () => {
    service.findMyTickets().subscribe();
    const req = httpMock.expectOne(baseUrl + 'my');
    expect(req.request.method).toBe('GET');
    req.flush(new GenericResponse());
  });

  it('findById should GET support/{id}', () => {
    service.findById(5).subscribe();
    const req = httpMock.expectOne(baseUrl + '5');
    expect(req.request.method).toBe('GET');
    req.flush(new GenericResponse());
  });

  it('addTicket should POST the ticket body', () => {
    const ticket = { subject: 'help' };
    service.addTicket(ticket).subscribe();
    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(ticket);
    req.flush(new GenericResponse());
  });

  it('findExchangesByTicketId should GET support/{id}/echanges', () => {
    service.findExchangesByTicketId(9).subscribe();
    const req = httpMock.expectOne(baseUrl + '9/echanges');
    expect(req.request.method).toBe('GET');
    req.flush(new GenericResponse());
  });

  it('addExchange should POST to support/{id}/echanges', () => {
    const exchange = { message: 'hi' };
    service.addExchange(9, exchange).subscribe();
    const req = httpMock.expectOne(baseUrl + '9/echanges');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(exchange);
    req.flush(new GenericResponse());
  });

  it('updateStatus should PUT to support/{id}/status', () => {
    const payload = { status: 'CLOSED' };
    service.updateStatus(9, payload).subscribe();
    const req = httpMock.expectOne(baseUrl + '9/status');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush(new GenericResponse());
  });
});
