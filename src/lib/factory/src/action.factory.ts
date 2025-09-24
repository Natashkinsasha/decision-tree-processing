import { is_logic } from 'json-logic-js';
import { Action } from '../../action/src';
import { ensure } from '../../util/src';
import { ActionHandler } from './action-handler';

export * from '../../../domain/factory/dto.types';

export class ActionFactory {
  constructor(private readonly handlers: Map<string, ActionHandler>) {}

  createAction(dto: unknown): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto,
      `Invalid action JSON: expected object with 'type' property`
    );

    ensure(
      typeof dto.type === 'string',
      `Action type must be a string`
    );

    const handler = this.handlers.get(dto.type);
    if (!handler) {
      throw new Error(`Unknown action type: ${dto.type}`);
    }

    return handler.handle(dto, this);
  }
}