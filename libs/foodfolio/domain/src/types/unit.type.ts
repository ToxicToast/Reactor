import type { Units } from '../constants/index.js';

export type Unit = (typeof Units)[keyof typeof Units];
