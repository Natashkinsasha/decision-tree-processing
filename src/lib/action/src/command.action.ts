import { Action } from './action';
import { Command } from '../../command-bus/src';

export class CommandAction implements Action {
  constructor(private readonly command: Command) {}

  async execute(commandBus: any): Promise<void> {
    await commandBus.execute(this.command);
  }
}
