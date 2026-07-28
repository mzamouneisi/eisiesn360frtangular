import { formatDateByPattern, formatDateTimeLocal, getDateParts, getEasterDate, pad2 } from './date.util';

describe('date.util', () => {

  it('pad2 complete sur 2 digits', () => {
    expect(pad2(7)).toBe('07');
    expect(pad2('12')).toBe('12');
    expect(pad2('')).toBe('');
  });

  it('getDateParts retourne les composants sur 2 digits', () => {
    const parts = getDateParts(new Date(2025, 0, 5, 9, 8, 7));
    expect(parts).toEqual({ year: '2025', month: '01', day: '05', hour: '09', min: '08', sec: '07' });
  });

  it('formatDateByPattern remplace yyyy MM dd HH mm ss', () => {
    const d = new Date(2025, 10, 3, 14, 5, 6);
    expect(formatDateByPattern(d, 'dd/MM/yyyy HH:mm:ss')).toBe('03/11/2025 14:05:06');
  });

  it('formatDateTimeLocal retourne le format datetime-local', () => {
    expect(formatDateTimeLocal(new Date(2025, 1, 2, 3, 4))).toBe('2025-02-02T03:04');
  });

  it('getEasterDate calcule le dimanche de Paques', () => {
    expect(getEasterDate(2025).getTime()).toBe(new Date(2025, 3, 20).getTime());
    expect(getEasterDate(2024).getTime()).toBe(new Date(2024, 2, 31).getTime());
  });

});
