import {
  youtubeAnalytics,
  type youtubeAnalytics_v2,
} from '@googleapis/youtubeanalytics';
import type { OAuth2Client } from 'google-auth-library';
import { YOUTUBE_API } from '../constants/index.js';

export const createYouTubeAnalyticsApi = (
  client: OAuth2Client,
): youtubeAnalytics_v2.Youtubeanalytics => {
  return youtubeAnalytics({
    version: YOUTUBE_API.ANALYTICS_VERSION,
    auth: client,
  });
};
