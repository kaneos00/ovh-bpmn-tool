import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { metadataKey } from './acl.decorator';
import { UserGroup } from '../../../utils/UserGroup';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AclGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const remoteUser =
      request.headers[this.configService.getOrThrow('userHeader')];

    // ACL metadata can be declared on a controller or on an individual
    // handler. Handler metadata takes precedence over controller metadata.
    const aclContext =
      this.reflector.getAllAndOverride<{ allowedGroups?: UserGroup[] }>(
        metadataKey,
        [context.getHandler(), context.getClass()],
      ) ?? {};
    const { allowedGroups } = aclContext;

    if (!allowedGroups || !allowedGroups.length) {
      if (!remoteUser) {
        throw new UnauthorizedException();
      } else {
        return true;
      }
    }

    const userGroupsHeader: string | null =
      request.headers[this.configService.getOrThrow('userGroupsHeader')] ??
      null;

    if (!userGroupsHeader) {
      return false;
    }

    const userGroups = userGroupsHeader.split(',');
    return allowedGroups.some((group: UserGroup) => {
      return userGroups.some((userGroup) =>
        userGroup.trim().startsWith(group + '-'),
      );
    });
  }
}
