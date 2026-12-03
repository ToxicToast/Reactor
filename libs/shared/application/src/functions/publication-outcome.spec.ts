import { PublishError } from '../errors/index.js';
import { failedOutcome } from './failed-outcome.function.js';
import { failedOutcomeOf } from './failed-outcome-of.function.js';
import { publishedOutcome } from './published-outcome.function.js';

describe('publication outcomes', () => {
  it('carries the remote id of a published target', () => {
    expect(publishedOutcome('video-1')).toEqual({
      remote_id: 'video-1',
      error: null,
      retryable: false,
    });
  });

  it('carries the error and retry hint of a failed target', () => {
    expect(failedOutcome('quotaExceeded', false)).toEqual({
      remote_id: null,
      error: 'quotaExceeded',
      retryable: false,
    });
  });

  it('turns an expected publish error into an outcome', () => {
    expect(failedOutcomeOf(new PublishError('busy', true))).toEqual({
      remote_id: null,
      error: 'busy',
      retryable: true,
    });
  });

  it('rethrows unexpected errors', () => {
    const unexpected = new TypeError('broken');

    expect(() => failedOutcomeOf(unexpected)).toThrow(unexpected);
  });
});
