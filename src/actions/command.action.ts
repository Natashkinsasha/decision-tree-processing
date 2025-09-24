import { Action, Command } from '../types';

export class CommandAction implements Action {
  constructor(private readonly command: Command) {}

  async execute(commandBus: any): Promise<void> {
    await commandBus.execute(this.command);
  }
}
