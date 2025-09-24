import { Action, LoopAction } from '../../../lib/action';
import { ActionHandler } from '../../../lib/factory';
import { ensure } from '../../../lib/util';


export class LoopActionHandler implements ActionHandler {
  constructor(private readonly createAction: (dto: unknown) => Action) {}

  handle(dto: unknown): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'Loop',
      `Expected Loop action`
    );
    
    ensure(
      'times' in dto && typeof dto.times === 'number' && dto.times >= 0 && 'action' in dto,
      `'Loop' requires non-negative integer 'times' and 'action'`
    );

    const child = this.createAction(dto.action);
    return new LoopAction(dto.times, child);
  }
}
