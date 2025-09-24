import { describe, it, beforeEach } from 'mocha';
import { expect } from 'expect';
import { ActionFactory, ActionFactoryBuilder, ActionHandler } from '../src';
import { Action, SequenceAction, LoopAction, CommandAction } from '../../action/src';
import { Command } from '../../command-bus/src';

// Mock command for testing
class MockCommand implements Command {
  constructor(public readonly message: string) {}
}

// Mock action for testing
class MockAction implements Action {
  constructor(public readonly id: string) {}
  
  async execute(commandBus: any): Promise<void> {
    // Mock implementation
  }
}

// Mock handlers for testing
class MockActionHandler implements ActionHandler {
  constructor(private readonly actionToReturn: Action) {}
  
  handle(dto: unknown, factory: ActionFactory): Action {
    return this.actionToReturn;
  }
}

class SequenceActionHandler implements ActionHandler {
  handle(dto: unknown, factory: ActionFactory): Action {
    if (!dto || typeof dto !== 'object' || !('type' in dto) || dto.type !== 'Sequence') {
      throw new Error('Invalid action JSON: Expected Sequence action');
    }
    
    if (!('actions' in dto) || !Array.isArray(dto.actions)) {
      throw new Error("Invalid action JSON: 'Sequence' requires 'actions' array");
    }

    const children = dto.actions.map((action) => factory.createAction(action));
    return new SequenceAction(children);
  }
}

class LoopActionHandler implements ActionHandler {
  handle(dto: unknown, factory: ActionFactory): Action {
    if (!dto || typeof dto !== 'object' || !('type' in dto) || dto.type !== 'Loop') {
      throw new Error('Invalid action JSON: Expected Loop action');
    }
    
    if (!('times' in dto) || typeof dto.times !== 'number' || dto.times < 0 || !('action' in dto)) {
      throw new Error("Invalid action JSON: 'Loop' requires non-negative integer 'times' and 'action'");
    }

    const child = factory.createAction(dto.action);
    return new LoopAction(dto.times, child);
  }
}

class MockCommandActionHandler implements ActionHandler {
  handle(dto: unknown, factory: ActionFactory): Action {
    if (!dto || typeof dto !== 'object' || !('type' in dto) || dto.type !== 'MockCommand') {
      throw new Error('Invalid action JSON: Expected MockCommand action');
    }
    
    if (!('message' in dto) || typeof dto.message !== 'string') {
      throw new Error("Invalid action JSON: 'MockCommand' requires 'message' as string");
    }

    return new CommandAction(new MockCommand(dto.message));
  }
}

describe('ActionFactory', () => {
  let factory: ActionFactory;
  let mockAction: MockAction;
  let mockHandler: MockActionHandler;

  beforeEach(() => {
    mockAction = new MockAction('test-action');
    mockHandler = new MockActionHandler(mockAction);
    
    const handlers = new Map<string, ActionHandler>();
    handlers.set('MockAction', mockHandler);
    
    factory = new ActionFactory(handlers);
  });

  describe('constructor', () => {
    it('should create factory with handlers map', () => {
      const handlers = new Map<string, ActionHandler>();
      const testFactory = new ActionFactory(handlers);
      
      expect(testFactory).toBeInstanceOf(ActionFactory);
    });
  });

  describe('createAction', () => {
    it('should create action using registered handler', () => {
      const dto = { type: 'MockAction' };
      
      const result = factory.createAction(dto);
      
      expect(result).toBe(mockAction);
    });

    it('should throw error for invalid DTO (null)', () => {
      expect(() => {
        factory.createAction(null);
      }).toThrow("Invalid action JSON: expected object with 'type' property");
    });

    it('should throw error for invalid DTO (undefined)', () => {
      expect(() => {
        factory.createAction(undefined);
      }).toThrow("Invalid action JSON: expected object with 'type' property");
    });

    it('should throw error for invalid DTO (primitive)', () => {
      expect(() => {
        factory.createAction('string');
      }).toThrow("Invalid action JSON: expected object with 'type' property");
    });

    it('should throw error for DTO without type property', () => {
      expect(() => {
        factory.createAction({ data: 'test' });
      }).toThrow("Invalid action JSON: expected object with 'type' property");
    });

    it('should throw error for non-string type', () => {
      expect(() => {
        factory.createAction({ type: 123 });
      }).toThrow('Action type must be a string');
    });

    it('should throw error for unknown action type', () => {
      expect(() => {
        factory.createAction({ type: 'UnknownAction' });
      }).toThrow('Unknown action type: UnknownAction');
    });

    it('should pass DTO and factory to handler', () => {
      const dto = { type: 'MockAction', data: 'test' };
      let capturedDto: unknown;
      let capturedFactory: ActionFactory | undefined;
      
      const spyHandler: ActionHandler = {
        handle(dto: unknown, factory: ActionFactory): Action {
          capturedDto = dto;
          capturedFactory = factory;
          return mockAction;
        }
      };
      
      const handlers = new Map<string, ActionHandler>();
      handlers.set('MockAction', spyHandler);
      const testFactory = new ActionFactory(handlers);
      
      testFactory.createAction(dto);
      
      expect(capturedDto).toBe(dto);
      expect(capturedFactory).toBe(testFactory);
    });
  });

  describe('Integration with real handlers', () => {
    let integratedFactory: ActionFactory;

    beforeEach(() => {
      const handlers = new Map<string, ActionHandler>();
      handlers.set('Sequence', new SequenceActionHandler());
      handlers.set('Loop', new LoopActionHandler());
      handlers.set('MockCommand', new MockCommandActionHandler());
      
      integratedFactory = new ActionFactory(handlers);
    });

    it('should create SequenceAction from valid DTO', () => {
      const dto = {
        type: 'Sequence',
        actions: [
          { type: 'MockCommand', message: 'test1' },
          { type: 'MockCommand', message: 'test2' }
        ]
      };
      
      const result = integratedFactory.createAction(dto);
      
      expect(result).toBeInstanceOf(SequenceAction);
    });

    it('should create LoopAction from valid DTO', () => {
      const dto = {
        type: 'Loop',
        times: 3,
        action: { type: 'MockCommand', message: 'loop test' }
      };
      
      const result = integratedFactory.createAction(dto);
      
      expect(result).toBeInstanceOf(LoopAction);
    });

    it('should create CommandAction from valid DTO', () => {
      const dto = {
        type: 'MockCommand',
        message: 'command test'
      };
      
      const result = integratedFactory.createAction(dto);
      
      expect(result).toBeInstanceOf(CommandAction);
    });

    it('should handle nested actions', () => {
      const dto = {
        type: 'Sequence',
        actions: [
          {
            type: 'Loop',
            times: 2,
            action: { type: 'MockCommand', message: 'nested test' }
          },
          { type: 'MockCommand', message: 'after loop' }
        ]
      };
      
      const result = integratedFactory.createAction(dto);
      
      expect(result).toBeInstanceOf(SequenceAction);
    });

    it('should validate Sequence DTO structure', () => {
      const invalidDto = {
        type: 'Sequence'
        // missing actions array
      };
      
      expect(() => {
        integratedFactory.createAction(invalidDto);
      }).toThrow("Invalid action JSON: 'Sequence' requires 'actions' array");
    });

    it('should validate Loop DTO structure', () => {
      const invalidDto = {
        type: 'Loop',
        times: -1, // negative times
        action: { type: 'MockCommand', message: 'test' }
      };
      
      expect(() => {
        integratedFactory.createAction(invalidDto);
      }).toThrow("Invalid action JSON: 'Loop' requires non-negative integer 'times' and 'action'");
    });

    it('should validate MockCommand DTO structure', () => {
      const invalidDto = {
        type: 'MockCommand'
        // missing message
      };
      
      expect(() => {
        integratedFactory.createAction(invalidDto);
      }).toThrow("Invalid action JSON: 'MockCommand' requires 'message' as string");
    });

    it('should propagate errors from nested action creation', () => {
      const dto = {
        type: 'Sequence',
        actions: [
          { type: 'UnknownAction' } // This should cause an error
        ]
      };
      
      expect(() => {
        integratedFactory.createAction(dto);
      }).toThrow('Unknown action type: UnknownAction');
    });
  });
});

describe('ActionFactoryBuilder', () => {
  let builder: ActionFactoryBuilder<string>;

  beforeEach(() => {
    builder = new ActionFactoryBuilder<string>();
  });

  describe('constructor', () => {
    it('should create empty builder', () => {
      expect(builder).toBeInstanceOf(ActionFactoryBuilder);
    });
  });

  describe('addHandler', () => {
    it('should add handler and return builder for chaining', () => {
      const handler = new MockActionHandler(new MockAction('test'));
      
      const result = builder.addHandler('TestAction', handler);
      
      expect(result).toBe(builder);
    });

    it('should allow chaining multiple handlers', () => {
      const handler1 = new MockActionHandler(new MockAction('test1'));
      const handler2 = new MockActionHandler(new MockAction('test2'));
      
      const result = builder
        .addHandler('Action1', handler1)
        .addHandler('Action2', handler2);
      
      expect(result).toBe(builder);
    });
  });

  describe('build', () => {
    it('should create ActionFactory with registered handlers', () => {
      const handler = new MockActionHandler(new MockAction('test'));
      builder.addHandler('TestAction', handler);
      
      const factory = builder.build();
      
      expect(factory).toBeInstanceOf(ActionFactory);
    });

    it('should create factory that uses registered handlers', () => {
      const mockAction = new MockAction('test');
      const handler = new MockActionHandler(mockAction);
      builder.addHandler('TestAction', handler);
      
      const factory = builder.build();
      const result = factory.createAction({ type: 'TestAction' });
      
      expect(result).toBe(mockAction);
    });

    it('should create factory with multiple handlers', () => {
      const action1 = new MockAction('test1');
      const action2 = new MockAction('test2');
      const handler1 = new MockActionHandler(action1);
      const handler2 = new MockActionHandler(action2);
      
      builder
        .addHandler('Action1', handler1)
        .addHandler('Action2', handler2);
      
      const factory = builder.build();
      
      const result1 = factory.createAction({ type: 'Action1' });
      const result2 = factory.createAction({ type: 'Action2' });
      
      expect(result1).toBe(action1);
      expect(result2).toBe(action2);
    });
  });
});
