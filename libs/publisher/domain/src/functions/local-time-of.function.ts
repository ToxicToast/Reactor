import { REPORT_TIME } from '../constants/index.js';
import type { LocalTime } from '../interfaces/index.js';

const FORMAT = new Intl.DateTimeFormat(REPORT_TIME.LOCALE, {
  timeZone: REPORT_TIME.ZONE,
  weekday: 'short',
  hour: 'numeric',
  hourCycle: 'h23',
});

/** Wochentag und Stunde in Europe/Berlin, Sommer- und Winterzeit eingeschlossen */
export const localTimeOf = (date: Date): LocalTime => {
  let weekday = 0;
  let hour = 0;
  for (const part of FORMAT.formatToParts(date)) {
    if (part.type === 'weekday') {
      weekday =
        REPORT_TIME.WEEKDAYS[part.value as keyof typeof REPORT_TIME.WEEKDAYS];
    }
    if (part.type === 'hour') {
      hour = Number(part.value);
    }
  }
  return { weekday, hour };
};
