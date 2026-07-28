import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { LoggerService } from './logger.service';

describe('LoggerService', () => {
  let service: LoggerService;
  let originalEnableDebug: boolean;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoggerService);
    originalEnableDebug = (environment as any).enableDebugLogs;
  });

  afterEach(() => {
    (environment as any).enableDebugLogs = originalEnableDebug;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('debug / info gated by enableDebugLogs', () => {
    it('should not log debug when debug logs are disabled', () => {
      (environment as any).enableDebugLogs = false;
      const spy = spyOn(console, 'log');
      service.debug('hello');
      expect(spy).not.toHaveBeenCalled();
    });

    it('should log debug when debug logs are enabled', () => {
      (environment as any).enableDebugLogs = true;
      const spy = spyOn(console, 'log');
      service.debug('hello');
      expect(spy).toHaveBeenCalled();
    });

    it('should not log info when debug logs are disabled', () => {
      (environment as any).enableDebugLogs = false;
      const spy = spyOn(console, 'info');
      service.info('hello');
      expect(spy).not.toHaveBeenCalled();
    });

    it('should log info when debug logs are enabled', () => {
      (environment as any).enableDebugLogs = true;
      const spy = spyOn(console, 'info');
      service.info('hello');
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('warn / error always log', () => {
    it('should always log warn regardless of debug flag', () => {
      (environment as any).enableDebugLogs = false;
      const spy = spyOn(console, 'warn');
      service.warn('careful');
      expect(spy).toHaveBeenCalled();
    });

    it('should always log error regardless of debug flag', () => {
      (environment as any).enableDebugLogs = false;
      const spy = spyOn(console, 'error');
      service.error('boom');
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('sanitizeString (via warn)', () => {
    it('should redact email addresses in strings', () => {
      const spy = spyOn(console, 'warn');
      service.warn('contact john.doe@example.com now');
      const logged = spy.calls.mostRecent().args[0] as string;
      expect(logged).toContain('[REDACTED_EMAIL]');
      expect(logged).not.toContain('john.doe@example.com');
    });

    it('should redact bearer tokens in strings', () => {
      const spy = spyOn(console, 'warn');
      service.warn('Authorization: Bearer abc123.def456');
      const logged = spy.calls.mostRecent().args[0] as string;
      expect(logged).toContain('Bearer [REDACTED_TOKEN]');
      expect(logged).not.toContain('abc123.def456');
    });

    it('should prepend a timestamp to sanitized strings', () => {
      const spy = spyOn(console, 'warn');
      service.warn('plain message');
      const logged = spy.calls.mostRecent().args[0] as string;
      expect(logged).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2} plain message$/);
    });
  });

  describe('sanitize objects (via warn)', () => {
    it('should redact sensitive keys in objects', () => {
      const spy = spyOn(console, 'warn');
      service.warn({ username: 'bob', password: 'p@ss', token: 't', nested: { secret: 's' } });
      const logged = spy.calls.mostRecent().args[0] as any;
      expect(logged.username).toContain('bob');
      expect(logged.password).toBe('[REDACTED]');
      expect(logged.token).toBe('[REDACTED]');
      expect(logged.nested.secret).toBe('[REDACTED]');
    });

    it('should keep non-sensitive values untouched', () => {
      const spy = spyOn(console, 'warn');
      service.warn({ count: 3, active: true });
      const logged = spy.calls.mostRecent().args[0] as any;
      expect(logged.count).toBe(3);
      expect(logged.active).toBeTrue();
    });

    it('should handle circular references without throwing', () => {
      const spy = spyOn(console, 'warn');
      const obj: any = { a: 1 };
      obj.self = obj;
      expect(() => service.warn(obj)).not.toThrow();
      const logged = spy.calls.mostRecent().args[0] as any;
      expect(logged.self).toBe('[Circular]');
    });

    it('should preserve Date instances', () => {
      const spy = spyOn(console, 'warn');
      const d = new Date(2020, 0, 1);
      service.warn({ when: d });
      const logged = spy.calls.mostRecent().args[0] as any;
      expect(logged.when instanceof Date).toBeTrue();
    });

    it('should sanitize arrays element by element', () => {
      const spy = spyOn(console, 'warn');
      service.warn(['a@b.com', { password: 'x' }]);
      const logged = spy.calls.mostRecent().args[0] as any[];
      expect(logged[0]).toContain('[REDACTED_EMAIL]');
      expect(logged[1].password).toBe('[REDACTED]');
    });

    it('should pass through null and undefined unchanged', () => {
      const spy = spyOn(console, 'warn');
      service.warn(null);
      expect(spy.calls.mostRecent().args[0]).toBeNull();
    });
  });

  describe('getDateNow', () => {
    it('should format the current date as YYYY-MM-DDThh:mm:ss', () => {
      expect(service.getDateNow()).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);
    });
  });
});
