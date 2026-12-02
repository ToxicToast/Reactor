import {
  isPlatform,
  Platforms,
  type Platform,
} from '@toxictoast/publisher-domain';
import { invalidArgument } from '@toxictoast/shared-grpc';

export const reportPlatformOf = (value: string, field: string): Platform => {
  if (!isPlatform(value)) {
    throw invalidArgument(
      `${field} must be one of ${Object.values(Platforms).join(', ')}`,
    );
  }
  return value;
};
