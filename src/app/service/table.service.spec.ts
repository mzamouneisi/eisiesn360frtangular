import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { DataSharingService } from './data-sharing.service';
import { LoggerService } from './logger.service';
import { TableService } from './table.service';
import { UtilsService } from './utils.service';

describe('TableService', () => {
  let service: TableService;
  let httpMock: HttpTestingController;
  const tablesUrl = environment.apiUrl + '/tables/';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TableService,
        { provide: LoggerService, useValue: { debug: () => undefined, error: () => undefined, info: () => undefined, warn: () => undefined } },
        { provide: UtilsService, useValue: {} },
        { provide: DataSharingService, useValue: {} }
      ]
    });
    service = TestBed.inject(TableService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getTypeInput', () => {
    it('should map DATE columns to date input', () => {
      expect(service.getTypeInput('col', { COL: 'DATE' })).toBe('date');
    });

    it('should map TIMESTAMP columns to datetime-local input', () => {
      expect(service.getTypeInput('col', { COL: 'TIMESTAMP' })).toBe('datetime-local');
    });

    it('should map numeric column types to number input', () => {
      expect(service.getTypeInput('a', { A: 'INT' })).toBe('number');
      expect(service.getTypeInput('b', { B: 'NUMBER' })).toBe('number');
      expect(service.getTypeInput('c', { C: 'DECIMAL' })).toBe('number');
    });

    it('should map BOOL columns to checkbox input', () => {
      expect(service.getTypeInput('flag', { FLAG: 'BOOLEAN' })).toBe('checkbox');
    });

    it('should default unknown types to text input', () => {
      expect(service.getTypeInput('name', { NAME: 'VARCHAR' })).toBe('text');
    });
  });

  describe('getTables', () => {
    it('should sort tables alphabetically and invoke the success callback', () => {
      const fOk = jasmine.createSpy('fOk');
      const fKo = jasmine.createSpy('fKo');
      service.getTables(fOk, fKo);
      const req = httpMock.expectOne(tablesUrl);
      expect(req.request.method).toBe('GET');
      req.flush(['zebra', 'apple', 'mango']);
      expect(fOk).toHaveBeenCalledWith(['apple', 'mango', 'zebra']);
      expect(fKo).not.toHaveBeenCalled();
    });

    it('should invoke the error callback on failure', () => {
      const fOk = jasmine.createSpy('fOk');
      const fKo = jasmine.createSpy('fKo');
      service.getTables(fOk, fKo);
      httpMock.expectOne(tablesUrl).error(new ErrorEvent('boom'));
      expect(fKo).toHaveBeenCalled();
      expect(fOk).not.toHaveBeenCalled();
    });
  });

  describe('deleteTableData', () => {
    it('should DELETE and call success callback', () => {
      const fOk = jasmine.createSpy('fOk');
      service.deleteTableData('users', fOk, () => undefined);
      const req = httpMock.expectOne(tablesUrl + 'users');
      expect(req.request.method).toBe('DELETE');
      req.flush({});
      expect(fOk).toHaveBeenCalled();
    });
  });

  describe('executeSql', () => {
    it('should POST the SQL as text/plain and return the result rows', () => {
      const fOk = jasmine.createSpy('fOk');
      service.executeSql('SELECT 1', fOk, () => undefined);
      const req = httpMock.expectOne(tablesUrl + 'execute');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toBe('SELECT 1');
      req.flush([{ x: 1 }]);
      expect(fOk).toHaveBeenCalledWith([{ x: 1 }]);
    });

    it('should stringify the error for the failure callback', () => {
      const fKo = jasmine.createSpy('fKo');
      service.executeSql('bad', () => undefined, fKo);
      httpMock.expectOne(tablesUrl + 'execute').flush('nope', { status: 400, statusText: 'Bad Request' });
      expect(fKo).toHaveBeenCalled();
      expect(typeof fKo.calls.mostRecent().args[0]).toBe('string');
    });
  });

  describe('getColsOfTable', () => {
    it('should build the column type maps and call the success callback', () => {
      const fOk = jasmine.createSpy('fOk');
      service.getColsOfTable('users', fOk, () => undefined);
      const req = httpMock.expectOne(tablesUrl + 'users/columns');
      expect(req.request.method).toBe('GET');
      req.flush([
        { columnName: 'ID', dataType: 'INT' },
        { columnName: 'CREATED', dataType: 'DATE' }
      ]);
      expect(fOk).toHaveBeenCalled();
      const [cols, mapColType, mapColTypeInput] = fOk.calls.mostRecent().args;
      expect(cols.length).toBe(2);
      expect(mapColType).toEqual({ ID: 'INT', CREATED: 'DATE' });
      expect(mapColTypeInput['ID']).toBe('number');
      expect(mapColTypeInput['CREATED']).toBe('date');
    });
  });

  describe('openRelations', () => {
    it('should map backend relation fields to the Relation shape', () => {
      const fOk = jasmine.createSpy('fOk');
      service.openRelations(fOk, () => undefined);
      const req = httpMock.expectOne(tablesUrl + 'relations');
      req.flush([
        { TABLE_NAME: 't1', COLUMN_NAME: 'c1', TARGET_TABLE: 't2', TARGET_PK: 'id' }
      ]);
      expect(service.relationsData).toEqual([
        { table: 't1', column: 'c1', target_table: 't2', target_pk: 'id' } as any
      ]);
      expect(fOk).toHaveBeenCalledWith(service.relationsData);
    });

    it('should call the error callback on failure', () => {
      const fKo = jasmine.createSpy('fKo');
      service.openRelations(() => undefined, fKo);
      httpMock.expectOne(tablesUrl + 'relations').error(new ErrorEvent('err'));
      expect(fKo).toHaveBeenCalled();
    });
  });

  describe('importFromJsonToTable', () => {
    it('should POST json data to the import endpoint', () => {
      const fOk = jasmine.createSpy('fOk');
      const data = [{ id: 1 }];
      service.importFromJsonToTable('users', data, fOk, () => undefined);
      const req = httpMock.expectOne(tablesUrl + 'importFromJson/users');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(data);
      req.flush({ ok: true });
      expect(fOk).toHaveBeenCalledWith({ ok: true });
    });
  });

  describe('exportAllTablesToJson', () => {
    it('should GET the export endpoint and return the payload', () => {
      const fOk = jasmine.createSpy('fOk');
      service.exportAllTablesToJson(fOk, () => undefined);
      const req = httpMock.expectOne(tablesUrl + 'exportAllToJson');
      expect(req.request.method).toBe('GET');
      req.flush({ users: [] });
      expect(fOk).toHaveBeenCalledWith({ users: [] });
    });
  });
});
