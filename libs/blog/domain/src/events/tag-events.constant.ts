import { defineDomainEvents, TITLED } from '@toxictoast/shared-kernel';

export const TagEvents = defineDomainEvents('blog.tag', 2, TITLED.EVENT_NAMES);
