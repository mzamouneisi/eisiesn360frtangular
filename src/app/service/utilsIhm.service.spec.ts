import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { of } from 'rxjs';

import { ConfirmDialogComponent } from '../compo/_dialogs/confirm-dialog.component';
import { InfoDialogComponent } from '../compo/_dialogs/info-dialog.component';
import { ModalComponent } from '../compo/resources/ModalComponent';
import { LoggerService } from './logger.service';
import { UtilsIhmService } from './utilsIhm.service';

describe('UtilsIhmService', () => {
  let service: UtilsIhmService;
  let modalService: jasmine.SpyObj<NgbModal>;
  let matDialog: jasmine.SpyObj<MatDialog>;

  function fakeModalRef(result: Promise<any>) {
    return {
      componentInstance: {} as any,
      result
    };
  }

  beforeEach(() => {
    modalService = jasmine.createSpyObj('NgbModal', ['open']);
    matDialog = jasmine.createSpyObj('MatDialog', ['open']);

    TestBed.configureTestingModule({
      providers: [
        UtilsIhmService,
        { provide: LoggerService, useValue: { debug: () => undefined, error: () => undefined } },
        { provide: NgbModal, useValue: modalService },
        { provide: MatDialog, useValue: matDialog }
      ]
    });
    service = TestBed.inject(UtilsIhmService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('scrollToTop', () => {
    it('should scroll window to the top smoothly', () => {
      const spy = spyOn(window, 'scrollTo');
      service.scrollToTop();
      expect(spy).toHaveBeenCalled();
      expect(spy.calls.mostRecent().args[0] as any).toEqual({ top: 0, behavior: 'smooth' } as any);
    });
  });

  describe('openModal', () => {
    it('should open ModalComponent and set title/content/showCancel', () => {
      modalService.open.and.returnValue(fakeModalRef(Promise.resolve()) as any);
      service.openModal(true, 'My Title', 'My Content', () => undefined, () => undefined);
      expect(modalService.open).toHaveBeenCalledWith(ModalComponent);
      const ref = modalService.open.calls.mostRecent().returnValue as any;
      expect(ref.componentInstance.title).toBe('My Title');
      expect(ref.componentInstance.content).toBe('My Content');
      expect(ref.componentInstance.showCancel).toBeTrue();
    });
  });

  describe('confirm / info', () => {
    it('confirm should open a modal with a cancel button and a Confirmation title', () => {
      modalService.open.and.returnValue(fakeModalRef(Promise.resolve()) as any);
      service.confirm('sure?', () => undefined, () => undefined);
      const ref = modalService.open.calls.mostRecent().returnValue as any;
      expect(ref.componentInstance.title).toBe('Confirmation');
      expect(ref.componentInstance.showCancel).toBeTrue();
    });

    it('info should open a modal without a cancel button', () => {
      modalService.open.and.returnValue(fakeModalRef(Promise.resolve()) as any);
      service.info('fyi');
      const ref = modalService.open.calls.mostRecent().returnValue as any;
      expect(ref.componentInstance.title).toBe('Infos');
      expect(ref.componentInstance.showCancel).toBeFalse();
    });
  });

  describe('confirmYesNo', () => {
    it('should call the yes function when the modal resolves with "ok"', fakeAsync(() => {
      modalService.open.and.returnValue(fakeModalRef(Promise.resolve('ok')) as any);
      const ctx = { name: 'ctx' };
      const yes = jasmine.createSpy('yes');
      const no = jasmine.createSpy('no');
      service.confirmYesNo('sure?', ctx, yes, no);
      flushMicrotasks();
      expect(yes).toHaveBeenCalledWith(ctx);
      expect(no).not.toHaveBeenCalled();
    }));

    it('should call the no function when the modal resolves with a non-ok result', fakeAsync(() => {
      modalService.open.and.returnValue(fakeModalRef(Promise.resolve('cancel')) as any);
      const ctx = {};
      const yes = jasmine.createSpy('yes');
      const no = jasmine.createSpy('no');
      service.confirmYesNo('sure?', ctx, yes, no);
      flushMicrotasks();
      expect(no).toHaveBeenCalledWith(ctx);
      expect(yes).not.toHaveBeenCalled();
    }));

    it('should call the no function when the modal is dismissed', fakeAsync(() => {
      modalService.open.and.returnValue(fakeModalRef(Promise.reject('dismiss')) as any);
      const ctx = {};
      const no = jasmine.createSpy('no');
      service.confirmYesNo('sure?', ctx, () => undefined, no);
      flushMicrotasks();
      expect(no).toHaveBeenCalledWith(ctx);
    }));
  });

  describe('confirmDialog', () => {
    it('should call fctYes when the dialog closes truthy', () => {
      matDialog.open.and.returnValue({ afterClosed: () => of(true) } as any);
      const yes = jasmine.createSpy('yes');
      const no = jasmine.createSpy('no');
      service.confirmDialog('ok?', yes, no);
      expect(matDialog.open).toHaveBeenCalledWith(ConfirmDialogComponent, jasmine.any(Object));
      expect(yes).toHaveBeenCalled();
      expect(no).not.toHaveBeenCalled();
    });

    it('should call fctNo when the dialog closes falsy', () => {
      matDialog.open.and.returnValue({ afterClosed: () => of(false) } as any);
      const yes = jasmine.createSpy('yes');
      const no = jasmine.createSpy('no');
      service.confirmDialog('ok?', yes, no);
      expect(no).toHaveBeenCalled();
      expect(yes).not.toHaveBeenCalled();
    });
  });

  describe('infoDialog', () => {
    it('should open InfoDialogComponent and call fctYes on truthy close', () => {
      matDialog.open.and.returnValue({ afterClosed: () => of(true) } as any);
      const yes = jasmine.createSpy('yes');
      service.infoDialog('hello', yes);
      expect(matDialog.open).toHaveBeenCalledWith(InfoDialogComponent, jasmine.any(Object));
      expect(yes).toHaveBeenCalled();
    });

    it('should not open a dialog when the message is empty', () => {
      service.infoDialog('');
      expect(matDialog.open).not.toHaveBeenCalled();
    });
  });

  describe('downloadFile', () => {
    it('should create an anchor with the given href/download and click it', () => {
      const anchor = document.createElement('a');
      const clickSpy = spyOn(anchor, 'click');
      const createSpy = spyOn(document, 'createElement').and.returnValue(anchor);
      const appendSpy = spyOn(document.body, 'appendChild').and.callThrough();

      service.downloadFile('report.pdf', 'http://x/y.pdf');

      expect(createSpy).toHaveBeenCalledWith('a');
      expect(anchor.getAttribute('href')).toBe('http://x/y.pdf');
      expect(anchor.getAttribute('download')).toBe('report.pdf');
      expect(appendSpy).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
    });
  });
});
