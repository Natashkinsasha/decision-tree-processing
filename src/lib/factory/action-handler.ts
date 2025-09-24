import { Action } from '../action';

export interface ActionHandler {
  handle(dto: unknown): Action;
}
