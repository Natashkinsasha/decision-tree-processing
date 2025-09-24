import { Action, LoopAction } from '../../../lib/action/src';
import { ActionFactory, ActionHandler } from '../../../lib/factory/src';
import { ensure } from '../../../lib/util/src';


export class LoopActionHandler implements ActionHandler {
  constructor() {}

  handle(dto: unknown, factory: ActionFactory): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'Loop',
      `Expected Loop action`
    );
    
    ensure(
      'times' in dto && typeof dto.times === 'number' && dto.times >= 0 && 'action' in dto,
      `'Loop' requires non-negative integer 'times' and 'action'`
    );

    const child = factory.createAction(dto.action);
    return new LoopAction(dto.times, child);
  }
}
