import {
  AggregateEditor,
  type DomainPersistence,
} from '@toxictoast/shared-application';
import type {
  ClipAnemic,
  ClipDomain,
  ClipFactory,
  ClipRepository,
} from '@toxictoast/publisher-domain';
import { PUBLISHING_MESSAGES } from '../constants/index.js';

export const createClipEditor = (
  factory: ClipFactory,
  repository: ClipRepository,
  persistence: DomainPersistence,
): AggregateEditor<ClipAnemic, ClipDomain> => {
  return new AggregateEditor<ClipAnemic, ClipDomain>(
    PUBLISHING_MESSAGES.CLIP,
    factory,
    repository,
    persistence,
  );
};
