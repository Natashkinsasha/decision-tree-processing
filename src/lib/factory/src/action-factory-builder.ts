import { ActionHandler } from './action-handler';
import { ActionFactory } from './action.factory';
import { ActionType } from '../../../domain/factory/dto.types';

export class ActionFactoryBuilder<S extends string> {
  private handlers = new Map<S, ActionHandler>();

  constructor() {
  }


  addHandler(type: S, handler: ActionHandler): this {
    this.handlers.set(type, handler);
    return this;
  }

  build(): ActionFactory {
    return new ActionFactory(this.handlers);
  }
}
