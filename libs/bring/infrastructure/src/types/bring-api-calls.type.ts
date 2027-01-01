import type { BringApi } from 'bring-shopping';

/** die Aufrufe, die der Client braucht; im Test durch eine Fälschung ersetzbar */
export type BringApiCalls = Pick<
  BringApi,
  'login' | 'getItems' | 'saveItem' | 'removeItem'
>;
