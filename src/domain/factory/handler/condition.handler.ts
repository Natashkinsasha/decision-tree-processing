import { is_logic } from 'json-logic-js';
import { Action } from '../../../lib';
import { ConditionAction } from '../../../lib';
import { ActionHandler } from '../../../lib/factory/action-handler';
import { ensure } from '../../../lib';

export class ConditionActionHandler implements ActionHandler {
  constructor(private readonly createAction: (dto: unknown) => Action) {}

  handle(dto: unknown): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'Condition',
      `Expected Condition action`
    );
    
    ensure(
      'logic' in dto && is_logic(dto.logic) && 'trueAction' in dto && 'falseAction' in dto,
      `'Condition' requires 'logic', 'trueAction', and 'falseAction'`
    );

    const trueAction = this.createAction(dto.trueAction);
    const falseAction = this.createAction(dto.falseAction);
    const data = 'data' in dto ? dto.data : {};
    
    return new ConditionAction(dto.logic, data, trueAction, falseAction);
  }
}
