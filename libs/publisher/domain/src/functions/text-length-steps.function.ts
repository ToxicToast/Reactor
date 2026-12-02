import { REPORT_PATTERNS } from '../constants/index.js';

/** die Schlüssel aller Stufen: 0-49, 50-99, …, 400+ */
export const textLengthSteps = (): Array<string> => {
  const steps = REPORT_PATTERNS.TEXT_LENGTH_STEPS;
  return steps.map((lower, index) => {
    const next = steps[index + 1];
    return next === undefined
      ? `${lower}${REPORT_PATTERNS.OPEN_END}`
      : `${lower}${REPORT_PATTERNS.RANGE_SEPARATOR}${next - 1}`;
  });
};
