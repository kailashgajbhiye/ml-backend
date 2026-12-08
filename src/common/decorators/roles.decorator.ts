import { SetMetadata, CustomDecorator } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (
  ...roles: Array<'admin' | 'viewer'>
): CustomDecorator<string> => SetMetadata(ROLES_KEY, roles);
