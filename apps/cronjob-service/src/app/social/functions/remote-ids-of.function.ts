import type { DuePost } from '@toxictoast/contracts-grpc';

export const remoteIdsOf = (
  posts: ReadonlyArray<DuePost>,
  platform: string,
): Array<string> => {
  return posts
    .filter((post) => {
      return post.platform === platform;
    })
    .map((post) => {
      return post.remote_id;
    });
};
