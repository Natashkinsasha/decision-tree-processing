import { Action, CommandAction } from '../../../lib/action';
import { ActionHandler } from '../../../lib/factory';
import { ensure } from '../../../lib/util';
import { SendSmsCommand } from '../../command';

export class SendSmsActionHandler implements ActionHandler {
  handle(dto: unknown): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'SendSms',
      `Expected SendSms action`
    );
    
    ensure(
      'phoneNumber' in dto && typeof dto.phoneNumber === 'string',
      `'SendSms' requires 'phoneNumber' as string`
    );

    return new CommandAction(new SendSmsCommand(dto.phoneNumber));
  }
}
