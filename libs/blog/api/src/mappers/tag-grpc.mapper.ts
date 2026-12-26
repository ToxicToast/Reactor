import type { TagAnemic } from '@toxictoast/blog-domain';
import type { Tag } from '@toxictoast/contracts-grpc';
import { titledToProto } from '@toxictoast/shared-grpc';

export class TagGrpcMapper {
  toProto(anemic: TagAnemic): Tag {
    return {
      ...titledToProto(anemic),
      slug: anemic.slug,
    };
  }
}
