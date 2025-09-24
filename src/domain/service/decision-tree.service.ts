import { CommandBus } from '../../lib/command-bus/src';
import { ActionFactory } from '../../lib/factory/src';

export class DecisionTreeService {
  constructor(private readonly commandBus: CommandBus, private readonly actionFactory: ActionFactory) {}

  async execute(dto: unknown): Promise<void> {
    const rootAction = this.actionFactory.createAction(dto);
    await rootAction.execute(this.commandBus);
  }
}
