import { Units } from '../constants/index.js';
import type { Unit } from '../types/index.js';

export const isUnit = (value: string): value is Unit => {
  return (Object.values(Units) as ReadonlyArray<string>).includes(value);
};
