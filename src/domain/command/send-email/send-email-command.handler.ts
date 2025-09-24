import { CommandHandler } from '../../../lib/command-bus/src';
import { SendEmailCommand } from './send-email.command';

export class SendEmailCommandHandler implements CommandHandler<SendEmailCommand> {
  public async handle(command: SendEmailCommand): Promise<void> {
    console.log(`Sending email from ${command.getSender()} to ${command.getReceiver()}`);
    return;
  }
}
