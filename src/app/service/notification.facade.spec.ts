import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { Notification } from '../model/notification';
import { GenericResponse } from '../model/response/genericResponse';
import { LoggerService } from './logger.service';
import { NotificationFacade } from './notification.facade';
import { UiFeedbackFacade } from './ui-feedback.facade';
import { UtilsService } from './utils.service';

describe('NotificationFacade', () => {
  let facade: NotificationFacade;
  let httpMock: HttpTestingController;
  let uiFeedback: UiFeedbackFacade;
  const notificationUrl = environment.apiUrl + '/notifications';

  function respWith(result: any[]): GenericResponse {
    return { header: null, body: { result } } as any;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        NotificationFacade,
        UiFeedbackFacade,
        { provide: LoggerService, useValue: { debug: () => undefined, error: () => undefined, info: () => undefined, warn: () => undefined } },
        { provide: UtilsService, useValue: { getDate: (d: any) => new Date('2020-01-02T00:00:00Z') } }
      ]
    });
    facade = TestBed.inject(NotificationFacade);
    uiFeedback = TestBed.inject(UiFeedbackFacade);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  it('getListNotifications/setListNotifications should read and write the stream', () => {
    expect(facade.getListNotifications()).toEqual([]);
    const list = [{ id: 1 } as Notification];
    facade.setListNotifications(list);
    expect(facade.getListNotifications()).toBe(list);
  });

  describe('loadNotifications', () => {
    it('should fetch from the server, populate the stream and increment the counter', () => {
      const items = [{ id: 1 } as Notification, { id: 2 } as Notification];
      let result: Notification[] = [];
      facade.loadNotifications().subscribe(r => (result = r));
      const req = httpMock.expectOne(notificationUrl);
      expect(req.request.method).toBe('GET');
      req.flush(respWith(items));
      expect(result).toEqual(items);
      expect(facade.getListNotifications()).toEqual(items);
      expect(facade.nbCallNotifications).toBe(1);
    });

    it('should invoke postLoadHook after a successful load', () => {
      const hook = jasmine.createSpy('postLoadHook');
      facade.postLoadHook = hook;
      facade.loadNotifications().subscribe();
      httpMock.expectOne(notificationUrl).flush(respWith([{ id: 1 } as Notification]));
      expect(hook).toHaveBeenCalled();
    });

    it('should return the cache during the cooldown window without a second request', () => {
      facade.loadNotifications().subscribe();
      httpMock.expectOne(notificationUrl).flush(respWith([{ id: 1 } as Notification]));
      facade.loadNotifications().subscribe();
      httpMock.expectNone(notificationUrl);
      expect(facade.nbCallNotifications).toBe(1);
    });

    it('should keep the cached list and swallow errors', () => {
      facade.setListNotifications([{ id: 9 } as Notification]);
      let result: Notification[] = [];
      facade.loadNotifications().subscribe(r => (result = r));
      httpMock.expectOne(notificationUrl).error(new ErrorEvent('boom'));
      expect(result).toEqual([{ id: 9 } as Notification]);
    });
  });

  describe('forceRefreshNotifications', () => {
    it('should bypass the cooldown and refetch', () => {
      facade.loadNotifications().subscribe();
      httpMock.expectOne(notificationUrl).flush(respWith([]));
      facade.forceRefreshNotifications();
      httpMock.expectOne(notificationUrl).flush(respWith([{ id: 3 } as Notification]));
      expect(facade.getListNotifications()).toEqual([{ id: 3 } as Notification]);
    });
  });

  describe('getNotifications', () => {
    it('should call the success callback with the notifications', () => {
      const fOk = jasmine.createSpy('fOk');
      facade.getNotifications(fOk, () => undefined);
      httpMock.expectOne(notificationUrl).flush(respWith([{ id: 1 } as Notification]));
      expect(fOk).toHaveBeenCalledWith([{ id: 1 } as Notification]);
    });
  });

  describe('CRUD server methods', () => {
    it('addNotificationServer should POST the notification', () => {
      const n = { id: 1 } as Notification;
      facade.addNotificationServer(n).subscribe();
      const req = httpMock.expectOne(notificationUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toBe(n);
      req.flush(new GenericResponse());
    });

    it('saveNotificationServer should PUT the notification', () => {
      const n = { id: 1 } as Notification;
      facade.saveNotificationServer(n).subscribe();
      const req = httpMock.expectOne(notificationUrl);
      expect(req.request.method).toBe('PUT');
      req.flush(new GenericResponse());
    });

    it('deleteNotificationServer should DELETE by id', () => {
      facade.deleteNotificationServer(5).subscribe();
      const req = httpMock.expectOne(notificationUrl + '/deleteById/5');
      expect(req.request.method).toBe('DELETE');
      req.flush(new GenericResponse());
    });

    it('addNotification should reload notifications after a successful POST', () => {
      const fOk = jasmine.createSpy('fOk');
      facade.addNotification({ id: 1 } as Notification, fOk, () => undefined);
      httpMock.expectOne(r => r.method === 'POST' && r.url === notificationUrl).flush(new GenericResponse());
      httpMock.expectOne(r => r.method === 'GET' && r.url === notificationUrl).flush(respWith([{ id: 1 } as Notification]));
      expect(fOk).toHaveBeenCalled();
    });

    it('addNotification should call the error callback on POST failure', () => {
      const fKo = jasmine.createSpy('fKo');
      facade.addNotification({ id: 1 } as Notification, () => undefined, fKo);
      httpMock.expectOne(r => r.method === 'POST' && r.url === notificationUrl).error(new ErrorEvent('boom'));
      expect(fKo).toHaveBeenCalled();
    });
  });

  describe('deleteNotificationsOfConsultant', () => {
    it('should DELETE by consultant id then reload', () => {
      const fOk = jasmine.createSpy('fOk');
      facade.deleteNotificationsOfConsultant(42, fOk, () => undefined);
      httpMock.expectOne(notificationUrl + '/deleteByConsultantId/42').flush(new GenericResponse());
      httpMock.expectOne(r => r.method === 'GET' && r.url === notificationUrl).flush(respWith([]));
      expect(fOk).toHaveBeenCalled();
    });
  });

  describe('deleteNotifications', () => {
    it('should add then remove a ui-feedback info around the delete-all request', () => {
      const addSpy = spyOn(uiFeedback, 'addInfo').and.callThrough();
      const delSpy = spyOn(uiFeedback, 'delInfo').and.callThrough();
      facade.deleteNotifications('bob', () => undefined, () => undefined);
      expect(addSpy).toHaveBeenCalledWith('deleteNotifications');
      httpMock.expectOne(notificationUrl + '/deleteAllByToUsername/bob').flush(new GenericResponse());
      httpMock.expectOne(r => r.method === 'GET' && r.url === notificationUrl).flush(respWith([]));
      expect(delSpy).toHaveBeenCalledWith('deleteNotifications');
    });

    it('should still clear the info on error', () => {
      const delSpy = spyOn(uiFeedback, 'delInfo').and.callThrough();
      const fKo = jasmine.createSpy('fKo');
      facade.deleteNotifications('bob', () => undefined, fKo);
      httpMock.expectOne(notificationUrl + '/deleteAllByToUsername/bob').error(new ErrorEvent('boom'));
      expect(delSpy).toHaveBeenCalledWith('deleteNotifications');
      expect(fKo).toHaveBeenCalled();
    });
  });

  describe('getNotificationNettoyee', () => {
    it('should normalize createdDate via UtilsService.getDate', () => {
      const n = { id: 1, createdDate: '2020-01-02' } as any as Notification;
      const cleaned = facade.getNotificationNettoyee(n);
      expect(cleaned.createdDate instanceof Date).toBeTrue();
    });
  });
});
