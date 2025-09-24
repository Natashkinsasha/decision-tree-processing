import { Action, CommandAction } from '../../../lib/action';
import { ActionHandler } from '../../../lib/factory';
import { ensure } from '../../../lib/util';
import { SendEmailCommand } from '../../command';


export class SendEmailActionHandler implements ActionHandler {
  handle(dto: unknown): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'SendEmail',
      `Expected SendEmail action`
    );
    
    ensure(
      'sender' in dto &&
        typeof dto.sender === 'string' &&
        'receiver' in dto &&
        typeof dto.receiver === 'string',
      `'SendEmail' requires 'sender' and 'receiver' as strings`
    );

    return new CommandAction(new SendEmailCommand(dto.sender, dto.receiver));
  }
}
