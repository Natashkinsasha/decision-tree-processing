import { Action, SequenceAction } from '../../../lib/action';
import { ActionHandler } from '../../../lib/factory';
import { ensure } from '../../../lib/util';

export class SequenceActionHandler implements ActionHandler {
  constructor(private readonly createAction: (dto: unknown) => Action) {}

  handle(dto: unknown): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto && dto.type === 'Sequence',
      `Expected Sequence action`
    );
    
    ensure(
      'actions' in dto && Array.isArray(dto.actions),
      `'Sequence' requires 'actions' array`
    );

    const children = dto.actions.map(this.createAction);
    return new SequenceAction(children);
  }
}
