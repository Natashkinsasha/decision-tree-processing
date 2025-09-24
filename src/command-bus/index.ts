import { Type, Command, CommandHandler } from '../types';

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
