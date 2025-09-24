import { CommandBus } from '../command-bus';
import { ActionFactory } from '../factory/action.factory';

export class DecisionTreeService {
  constructor(private readonly commandBus: CommandBus) {}

  async execute(actionConfig: any): Promise<void> {
    const rootAction = ActionFactory.createAction(actionConfig);
    await rootAction.execute(this.commandBus);
  }
}
