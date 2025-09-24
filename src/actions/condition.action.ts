import { AdditionalOperation, RulesLogic } from 'json-logic-js';
import * as jsonLogic from 'json-logic-js';
import { Action } from './action';

export class ConditionAction implements Action {
  constructor(
    private readonly logic: RulesLogic<AdditionalOperation>,
    private readonly data: unknown,
    private readonly trueAction: Action,
    private readonly falseAction: Action
  ) {}

  async execute(commandBus: any): Promise<void> {
    try {
      const result = jsonLogic.apply(this.logic, this.data);

      if (result) {
        await this.trueAction.execute(commandBus);
      } else {
        await this.falseAction.execute(commandBus);
      }
    } catch (error) {
      throw new Error(`Failed to evaluate JSON Logic condition: ${error}`);
    }
  }
}
