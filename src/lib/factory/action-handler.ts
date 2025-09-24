import { Action } from '../action';
import { ActionFactory } from './action.factory';

export interface ActionHandler {
  handle(dto: unknown, factory: ActionFactory): Action;
}
