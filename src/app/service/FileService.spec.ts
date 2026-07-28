import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { GenericResponse } from '../model/response/genericResponse';
import { DataSharingService } from './data-sharing.service';
import { FileService } from './FileService';
import { LoggerService } from './logger.service';
import { UtilsService } from './utils.service';

describe('FileService', () => {
  let service: FileService;
  let httpMock: HttpTestingController;
  const uploadUrl = environment.apiUrl + '/file/upload';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        FileService,
        { provide: LoggerService, useValue: { debug: () => undefined, error: () => undefined } },
        { provide: UtilsService, useValue: {} },
        { provide: DataSharingService, useValue: {} }
      ]
    });
    service = TestBed.inject(FileService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('uploadFile should POST multipart form-data containing the file', () => {
    const file = new File(['content'], 'doc.txt', { type: 'text/plain' });
    let received: GenericResponse | undefined;
    service.uploadFile(file).subscribe(r => (received = r));

    const req = httpMock.expectOne(uploadUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body instanceof FormData).toBeTrue();
    expect((req.request.body as FormData).get('file')).toBe(file);

    const resp = new GenericResponse();
    req.flush(resp);
    expect(received).toBe(resp);
  });

  it('uploadPdf00 should POST the file and return the string result', () => {
    const file = new File(['pdf'], 'a.pdf', { type: 'application/pdf' });
    let received: string | undefined;
    service.uploadPdf00(file).subscribe(r => (received = r));

    const req = httpMock.expectOne(uploadUrl);
    expect(req.request.method).toBe('POST');
    expect((req.request.body as FormData).get('file')).toBe(file);
    req.flush('ok');
    expect(received).toBe('ok');
  });
});
