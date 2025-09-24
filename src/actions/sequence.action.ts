import { Action } from '../types';

export class SequenceAction implements Action {
  constructor(private readonly actions: Action[]) {}

  async execute(commandBus: any): Promise<void> {
    for (const action of this.actions) {
      await action.execute(commandBus);
    }
  }
}
