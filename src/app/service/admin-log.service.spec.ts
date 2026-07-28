import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { AdminLogService } from './admin-log.service';

describe('AdminLogService', () => {
  let service: AdminLogService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.apiUrl + '/admin/logs';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AdminLogService]
    });
    service = TestBed.inject(AdminLogService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('tail', () => {
    it('should clamp the requested line count to a minimum of 1', () => {
      service.tail(-5).subscribe();
      const req = httpMock.expectOne(r => r.url === baseUrl + '/tail');
      expect(req.request.params.get('lines')).toBe('1');
      req.flush('');
    });

    it('should clamp the requested line count to a maximum of 1000000', () => {
      service.tail(5000000).subscribe();
      const req = httpMock.expectOne(r => r.url === baseUrl + '/tail');
      expect(req.request.params.get('lines')).toBe('1000000');
      req.flush('');
    });

    it('should default to 200 lines for a falsy/non-numeric value', () => {
      service.tail(NaN).subscribe();
      const req = httpMock.expectOne(r => r.url === baseUrl + '/tail');
      expect(req.request.params.get('lines')).toBe('200');
      req.flush('');
    });

    it('should split plain text into lines and strip carriage returns', () => {
      let result: string[] = [];
      service.tail(10).subscribe(r => (result = r));
      const req = httpMock.expectOne(r => r.url === baseUrl + '/tail');
      req.flush('line1\r\nline2\nline3');
      expect(result).toEqual(['line1', 'line2', 'line3']);
    });

    it('should return an empty array for empty response', () => {
      let result: string[] = ['x'];
      service.tail(10).subscribe(r => (result = r));
      httpMock.expectOne(r => r.url === baseUrl + '/tail').flush('');
      expect(result).toEqual([]);
    });

    it('should extract lines from a JSON array payload', () => {
      let result: string[] = [];
      service.tail(10).subscribe(r => (result = r));
      const req = httpMock.expectOne(r => r.url === baseUrl + '/tail');
      req.flush(JSON.stringify({ body: { result: ['a', 'b'] } }));
      expect(result).toEqual(['a', 'b']);
    });

    it('should extract lines from a JSON result.lines payload', () => {
      let result: string[] = [];
      service.tail(10).subscribe(r => (result = r));
      const req = httpMock.expectOne(r => r.url === baseUrl + '/tail');
      req.flush(JSON.stringify({ result: { lines: ['x', 'y', 'z'] } }));
      expect(result).toEqual(['x', 'y', 'z']);
    });
  });

  describe('getLineCount', () => {
    it('should parse a direct numeric count', () => {
      let count = -99;
      service.getLineCount().subscribe(c => (count = c));
      httpMock.expectOne(baseUrl + '/count').flush('42');
      expect(count).toBe(42);
    });

    it('should truncate and floor negative counts to zero', () => {
      let count = -99;
      service.getLineCount().subscribe(c => (count = c));
      httpMock.expectOne(baseUrl + '/count').flush('-5');
      expect(count).toBe(0);
    });

    it('should parse a nested JSON count', () => {
      let count = -99;
      service.getLineCount().subscribe(c => (count = c));
      httpMock.expectOne(baseUrl + '/count').flush(JSON.stringify({ body: { result: { count: 7 } } }));
      expect(count).toBe(7);
    });

    it('should return -1 for empty response', () => {
      let count = -99;
      service.getLineCount().subscribe(c => (count = c));
      httpMock.expectOne(baseUrl + '/count').flush('');
      expect(count).toBe(-1);
    });

    it('should cache the request and not refetch without force', () => {
      service.getLineCount().subscribe();
      httpMock.expectOne(baseUrl + '/count').flush('3');
      service.getLineCount().subscribe();
      httpMock.expectNone(baseUrl + '/count');
    });

    it('should refetch when forceRefresh is true', () => {
      service.getLineCount().subscribe();
      httpMock.expectOne(baseUrl + '/count').flush('3');
      service.getLineCount(true).subscribe();
      httpMock.expectOne(baseUrl + '/count').flush('9');
      expect(service.getLineCountSnapshot()).toBe(9);
    });

    it('should update the snapshot and lineCount$ stream', () => {
      let streamed = -99;
      service.lineCount$().subscribe(v => (streamed = v));
      service.getLineCount().subscribe();
      httpMock.expectOne(baseUrl + '/count').flush('11');
      expect(streamed).toBe(11);
      expect(service.getLineCountSnapshot()).toBe(11);
    });
  });

  describe('refreshLineCount', () => {
    it('should force a refresh', () => {
      service.getLineCount().subscribe();
      httpMock.expectOne(baseUrl + '/count').flush('1');
      service.refreshLineCount().subscribe();
      httpMock.expectOne(baseUrl + '/count').flush('2');
      expect(service.getLineCountSnapshot()).toBe(2);
    });
  });

  it('should expose an initial snapshot of -1', () => {
    expect(service.getLineCountSnapshot()).toBe(-1);
  });
});
