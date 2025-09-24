import { Command } from '../../../lib/command-bus';

export class SendEmailCommand implements Command {
  constructor(
    private readonly sender: string,
    private readonly receiver: string
  ) {}
  
  public getSender(): string {
    return this.sender;
  }
  
  public getReceiver(): string {
    return this.receiver;
  }
}
