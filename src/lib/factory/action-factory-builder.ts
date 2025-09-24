import { ActionHandler } from './action-handler';
import { ActionFactory } from './action.factory';

export class ActionFactoryBuilder {
  private handlers = new Map<string, ActionHandler>();

  constructor() {
  }


  addHandler(type: string, handler: ActionHandler): this {
    this.handlers.set(type, handler);
    return this;
  }

  build(): ActionFactory {
    return new ActionFactory(this.handlers);
  }
}
