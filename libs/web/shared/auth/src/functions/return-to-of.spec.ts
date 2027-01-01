import { isSignInCallback } from './is-sign-in-callback.function';
import { returnToOf } from './return-to-of.function';

describe('returnToOf', () => {
  it('keeps a path inside the app', () => {
    expect(returnToOf({ returnTo: '/foodfolio/items' })).toBe(
      '/foodfolio/items',
    );
  });

  it.each([
    [undefined],
    [null],
    [{}],
    [{ returnTo: 'https://evil.example' }],
    [{ returnTo: '//evil.example' }],
  ])('falls back to the start page for %p', (state) => {
    expect(returnToOf(state)).toBe('/');
  });
});

describe('isSignInCallback', () => {
  it('needs both code and state', () => {
    expect(isSignInCallback('?code=a&state=b')).toBe(true);
    expect(isSignInCallback('?code=a')).toBe(false);
  });
});
