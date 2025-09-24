import { Action } from '../../action/src';
import { ActionFactory } from './action.factory';

export interface ActionHandler {
  handle(dto: unknown, factory: ActionFactory): Action;
}
