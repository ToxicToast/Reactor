import type { Nullable } from '@toxictoast/shared-types';
import { REPORT_PATTERNS } from '../constants/index.js';
import { textLengthSteps } from './text-length-steps.function.js';

/** ohne Text zählt der Beitrag zur kürzesten Stufe */
export const textLengthStepOf = (text: Nullable<string>): string => {
  const length = text?.length ?? 0;
  const steps = REPORT_PATTERNS.TEXT_LENGTH_STEPS;
  let index = 0;
  for (let step = 0; step < steps.length; step++) {
    if (length >= steps[step]) {
      index = step;
    }
  }
  return textLengthSteps()[index];
};
