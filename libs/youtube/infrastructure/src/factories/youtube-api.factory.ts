import { youtube, type youtube_v3 } from '@googleapis/youtube';
import type { OAuth2Client } from 'google-auth-library';
import { YOUTUBE_API } from '../constants/index.js';

export const createYouTubeApi = (client: OAuth2Client): youtube_v3.Youtube => {
  return youtube({ version: YOUTUBE_API.DATA_VERSION, auth: client });
};
