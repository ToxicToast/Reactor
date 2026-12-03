import type { Sleep } from '../types/index.js';

export const wait: Sleep = (milliseconds) => {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
};
