import { is_logic } from 'json-logic-js';
import { Action, ConditionAction } from '../../../lib/action/src';
import { ActionFactory, ActionHandler } from '../../../lib/factory/src';
import { ensure } from '../../../lib/util/src';


export class ConditionActionHandler implements ActionHandler {
  constructor() {}

  handle(dto: unknown, factory: ActionFactory): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'Condition',
      `Expected Condition action`
    );
    
    ensure(
      'logic' in dto && is_logic(dto.logic) && 'trueAction' in dto && 'falseAction' in dto,
      `'Condition' requires 'logic', 'trueAction', and 'falseAction'`
    );

    const trueAction = factory.createAction(dto.trueAction);
    const falseAction = factory.createAction(dto.falseAction);
    const data = 'data' in dto ? dto.data : {};
    
    return new ConditionAction(dto.logic, data, trueAction, falseAction);
  }
}
