import { TitledDomain } from '@toxictoast/shared-kernel';
import type { TagAnemic } from '../anemics/index.js';
import { TAG_MESSAGES } from '../constants/index.js';
import { TagEvents, type TagEventPayload } from '../events/index.js';

export class TagDomain extends TitledDomain<TagAnemic, TagEventPayload> {
  protected readonly events = TagEvents;
  protected readonly messages = TAG_MESSAGES;

  protected override toEventPayload(): TagEventPayload {
    return {
      ...this.titledPayload(),
      slug: this.state.slug,
    };
  }
}
