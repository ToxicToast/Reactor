import type { Nullable } from '@toxictoast/shared-types';
import { InstagramContainerStates } from '../constants/index.js';
import type {
  InstagramContainerStatus,
  InstagramReelPublisher,
} from '../interfaces/index.js';

export class FakeInstagramReelPublisher implements InstagramReelPublisher {
  readonly containers: Array<{
    media_url: string;
    caption: Nullable<string>;
  }> = [];
  readonly waited: Array<string> = [];
  readonly published: Array<string> = [];
  status: InstagramContainerStatus = {
    state: InstagramContainerStates.FINISHED,
    detail: null,
  };
  failWith: Nullable<Error> = null;

  async createContainer(
    _account: unknown,
    mediaUrl: string,
    caption: Nullable<string>,
  ): Promise<string> {
    if (this.failWith) {
      throw this.failWith;
    }
    this.containers.push({ media_url: mediaUrl, caption });
    return `container-${this.containers.length}`;
  }

  async waitForContainer(
    _account: unknown,
    containerId: string,
  ): Promise<InstagramContainerStatus> {
    this.waited.push(containerId);
    return this.status;
  }

  async publishContainer(
    _account: unknown,
    containerId: string,
  ): Promise<string> {
    this.published.push(containerId);
    return 'media-1';
  }
}
