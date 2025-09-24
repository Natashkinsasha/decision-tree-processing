
export interface Action {
  execute(commandBus: any): Promise<void>;
}
