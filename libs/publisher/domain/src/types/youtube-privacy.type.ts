import type { YouTubePrivacies } from '../constants/index.js';

export type YouTubePrivacy =
  (typeof YouTubePrivacies)[keyof typeof YouTubePrivacies];
