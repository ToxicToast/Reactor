import type { Location } from '@toxictoast/contracts-grpc';
import type { LocationAnemic } from '@toxictoast/foodfolio-domain';
import { titledTreeToProto } from '@toxictoast/shared-grpc';

export const locationToProto = (location: LocationAnemic): Location => {
  return {
    ...titledTreeToProto(location),
    freezer: location.freezer,
  };
};
