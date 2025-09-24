import { Action } from './action';

export class LoopAction implements Action {
  constructor(
    private readonly times: number,
    private readonly action: Action
  ) {}

  async execute(commandBus: any): Promise<void> {
    for (let i = 0; i < this.times; i++) {
      await this.action.execute(commandBus);
    }
  }
}
