import { Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AclGuard } from '../../../../shared-kernel/modules/acl/infrastructure/acl.guard';
import { metadataKey } from '../../../../shared-kernel/modules/acl/infrastructure/acl.decorator';
import { UserGroup } from '../../../../shared-kernel/utils/UserGroup';

describe('AclGuard group matching', () => {
  const makeGuard = (allowedGroups: UserGroup[]) => {
    const handler = {};
    const controller = {};
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue({ allowedGroups }),
    } as unknown as Reflector;
    const configService = {
      getOrThrow: jest.fn((key: string) =>
        key === 'userHeader' ? 'remote-user' : 'remote-user-groups',
      ),
    } as unknown as ConfigService;
    const guard = new AclGuard(reflector, configService);

    const activate = (groups: string) =>
      guard.canActivate({
        getHandler: () => handler,
        getClass: () => controller,
        switchToHttp: () => ({
          getRequest: () => ({
            headers: {
              'remote-user': 'demo-user',
              'remote-user-groups': groups,
            },
          }),
        }),
      } as never);

    return { guard, activate, reflector, handler, controller };
  };

  it('resolves ACL metadata from the handler before the controller', async () => {
    const { activate, reflector, handler, controller } = makeGuard([
      UserGroup.Admin,
    ]);

    await expect(activate('bpmn-tool-admin-demo')).resolves.toBe(true);
    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(metadataKey, [
      handler,
      controller,
    ]);
  });

  it('accepts the exact organization administrator group', async () => {
    const { activate } = makeGuard([UserGroup.Admin]);

    await expect(activate('bpmn-tool-admin-demo')).resolves.toBe(true);
  });

  it('accepts alphanumeric identity suffixes for the exact admin group', async () => {
    const { activate } = makeGuard([UserGroup.Admin]);

    await expect(activate('bpmn-tool-admin-admin01')).resolves.toBe(true);
  });

  it('does not grant organization administration to a read-write user', async () => {
    const { activate } = makeGuard([UserGroup.Admin]);

    await expect(activate('bpmn-tool-readwrite-demo')).resolves.toBe(false);
  });

  it('does not match an administrator group name embedded in another group', async () => {
    const { activate } = makeGuard([UserGroup.Admin]);

    await expect(activate('not-bpmn-tool-admin-demo')).resolves.toBe(false);
  });

  it('trims whitespace around individual trusted group values', async () => {
    const { activate } = makeGuard([UserGroup.Admin]);

    await expect(
      activate('bpmn-tool-readonly-demo, bpmn-tool-admin-demo '),
    ).resolves.toBe(true);
  });
});
