import { Command } from '../../../lib/command-bus/src';


export class SendSmsCommand implements Command {
  constructor(private readonly phoneNumber: string) {}
  
  public getPhoneNumber(): string {
    return this.phoneNumber;
  }
}
