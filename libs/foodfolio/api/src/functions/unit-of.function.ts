import { isUnit, Units, type Unit } from '@toxictoast/foodfolio-domain';
import { invalidArgument } from '@toxictoast/shared-grpc';

export const unitOf = (value: string): Unit => {
  if (!isUnit(value)) {
    throw invalidArgument(
      `unit must be one of ${Object.values(Units).join(', ')}`,
    );
  }
  return value;
};
