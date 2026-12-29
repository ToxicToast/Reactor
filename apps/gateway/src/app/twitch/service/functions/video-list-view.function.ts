import type { ListVideosResponse } from '@toxictoast/contracts-grpc';
import type { VideoView } from '../interfaces/index.js';
import { videoView } from './video-view.function.js';

export const videoListView = (
  response: ListVideosResponse,
): { videos: Array<VideoView> } => {
  return { videos: response.videos.map(videoView) };
};
