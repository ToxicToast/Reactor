import { status } from '@grpc/grpc-js';
import { isGrpcError } from './is-grpc-error.function.js';

export const isGrpcNotFound = (error: unknown): boolean => {
  return isGrpcError(error) && error.code === status.NOT_FOUND;
};
