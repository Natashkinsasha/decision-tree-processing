import { CommandHandler } from '../../../lib/command-bus';
import { SendSmsCommand } from './send-sms.command';

export class SendSmsCommandHandler implements CommandHandler<SendSmsCommand> {
  public async handle(command: SendSmsCommand): Promise<void> {
    console.log(`Sending sms from ${command.getPhoneNumber()}`);
    return;
  }
}
