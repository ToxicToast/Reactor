export const TITLED = {
  TITLE_MAX: 100,
  MESSAGES: {
    TITLE: 'Title must not be empty and at most 100 characters',
  },
  /** dieselben Event-Namen für alle Stammdaten mit Titel */
  EVENT_NAMES: {
    CREATED: 'created',
    UPDATED: 'updated',
    DELETED: 'deleted',
    RESTORED: 'restored',
  },
} as const;
