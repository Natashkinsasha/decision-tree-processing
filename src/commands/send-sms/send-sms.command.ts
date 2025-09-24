import { Command } from '../../command-bus';

export class SendSmsCommand implements Command {
  constructor(private readonly phoneNumber: string) {}
  
  public getPhoneNumber(): string {
    return this.phoneNumber;
  }
}
