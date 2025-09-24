import { Command } from '../../../lib/command-bus';


export class SendSmsCommand implements Command {
  constructor(private readonly phoneNumber: string) {}
  
  public getPhoneNumber(): string {
    return this.phoneNumber;
  }
}
