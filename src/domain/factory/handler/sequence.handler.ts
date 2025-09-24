import { Action, SequenceAction } from '../../../lib/action/src';
import { ActionFactory, ActionHandler } from '../../../lib/factory/src';
import { ensure } from '../../../lib/util/src';

export class SequenceActionHandler implements ActionHandler {
  constructor() {}

  handle(dto: unknown, factory: ActionFactory): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'Sequence',
      `Expected Sequence action`
    );
    
    ensure(
      'actions' in dto && Array.isArray(dto.actions),
      `'Sequence' requires 'actions' array`
    );

    const children = dto.actions.map((action)=>(factory.createAction(action)));
    return new SequenceAction(children);
  }
}
