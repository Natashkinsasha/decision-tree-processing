export interface Type<T = any> extends Function {
  new (...args: any[]): T;
}

export interface Command {}

export interface CommandHandler<C extends Command> {
  handle(command: C): Promise<void>;
}

export interface Action {
  execute(commandBus: any): Promise<void>;
}
