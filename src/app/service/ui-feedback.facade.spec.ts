import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';

import { MyError } from 'src/app/resource/MyError';
import { LoggerService } from './logger.service';
import { UiFeedbackFacade } from './ui-feedback.facade';

describe('UiFeedbackFacade', () => {
  let facade: UiFeedbackFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UiFeedbackFacade,
        { provide: LoggerService, useValue: { debug: () => undefined, error: () => undefined } }
      ]
    });
    facade = TestBed.inject(UiFeedbackFacade);
  });

  function currentInfos(): string[] {
    let value: string[] = [];
    facade.infos$.pipe(take(1)).subscribe(v => (value = v));
    return value;
  }

  function currentErrors(): MyError[] {
    let value: MyError[] = [];
    facade.errors$.pipe(take(1)).subscribe(v => (value = v));
    return value;
  }

  it('should be created with empty streams', () => {
    expect(facade).toBeTruthy();
    expect(currentInfos()).toEqual([]);
    expect(currentErrors()).toEqual([]);
  });

  describe('infos', () => {
    it('should add an info', () => {
      facade.addInfo('loading');
      expect(currentInfos()).toEqual(['loading']);
    });

    it('should add multiple infos in order', () => {
      facade.addInfo('a');
      facade.addInfo('b');
      expect(currentInfos()).toEqual(['a', 'b']);
    });

    it('should delete a specific info', () => {
      facade.addInfo('a');
      facade.addInfo('b');
      facade.delInfo('a');
      expect(currentInfos()).toEqual(['b']);
    });

    it('should ignore deletion of an unknown info', () => {
      facade.addInfo('a');
      facade.delInfo('zzz');
      expect(currentInfos()).toEqual(['a']);
    });

    it('should clear all infos', () => {
      facade.addInfo('a');
      facade.addInfo('b');
      facade.clearInfos();
      expect(currentInfos()).toEqual([]);
    });
  });

  describe('errors', () => {
    it('should add an error via text helper', () => {
      facade.addErrorTxt('something failed');
      const errors = currentErrors();
      expect(errors.length).toBe(1);
      expect(errors[0].msg).toBe('something failed');
      expect(errors[0].title).toBe('');
    });

    it('should not add an error without a message', () => {
      facade.addError(new MyError('title', ''));
      expect(currentErrors()).toEqual([]);
    });

    it('should append reconnect hint for 401 errors (french title)', () => {
      facade.addError(new MyError('Erreur 401', 'unauthorized'));
      expect(currentErrors()[0].msg).toContain('recommandé de se reconnecter');
    });

    it('should append reconnect hint for 401 errors (english title)', () => {
      facade.addError(new MyError('Error 401', 'unauthorized'));
      expect(currentErrors()[0].msg).toContain('recommandé de se reconnecter');
    });

    it('should not append reconnect hint for non-401 errors', () => {
      facade.addError(new MyError('Erreur 500', 'server error'));
      expect(currentErrors()[0].msg).toBe('server error');
    });

    it('should delete an error matching msg and title', () => {
      facade.addError(new MyError('t1', 'm1'));
      facade.addError(new MyError('t2', 'm2'));
      facade.delError(new MyError('t1', 'm1'));
      const errors = currentErrors();
      expect(errors.length).toBe(1);
      expect(errors[0].msg).toBe('m2');
    });

    it('should clear all errors', () => {
      facade.addErrorTxt('e1');
      facade.addErrorTxt('e2');
      facade.clearErrors();
      expect(currentErrors()).toEqual([]);
    });
  });

  describe('clearInfosErrors', () => {
    it('should clear both infos and errors', () => {
      facade.addInfo('i');
      facade.addErrorTxt('e');
      facade.clearInfosErrors();
      expect(currentInfos()).toEqual([]);
      expect(currentErrors()).toEqual([]);
    });
  });
});
