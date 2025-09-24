import { Type } from './type';
import { Command } from './command';
import { CommandHandler } from './command-handler';

export * from './type';
export * from './command';
export * from './command-handler';

export class CommandBus {
  private readonly handlers = new Map<Function, CommandHandler<Command>>();

  public register<C extends Command>(type: Type<C>, handler: CommandHandler<C>): void {
    this.handlers.set(type, handler);
  }

  public async execute<C extends Command>(command: C): Promise<void> {
    const ctor = command.constructor as Function;
    const handler = this.handlers.get(ctor);
    if (!handler) {
      throw new Error(`No handler registered for ${ctor.name}`);
    }
    await handler.handle(command);
  }
}
