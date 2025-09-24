import { describe, it, beforeEach } from 'mocha';
import { expect } from 'expect';
import { Action } from '../src';
import { SequenceAction } from '../src';
import { LoopAction } from '../src';
import { ConditionAction } from '../src';
import { CommandAction } from '../src';
import { Command, CommandBus, CommandHandler } from '../../command-bus/src';

// Mock command for testing
class MockCommand implements Command {
  constructor(public readonly id: string) {}
}

class MockCommandHandler implements CommandHandler<MockCommand> {
  public executedCommands: MockCommand[] = [];

  async handle(command: MockCommand): Promise<void> {
    this.executedCommands.push(command);
  }
}

// Mock action for testing
class MockAction implements Action {
  public executionCount = 0;
  public lastCommandBus: any;

  constructor(public readonly id: string) {}

  async execute(commandBus: any): Promise<void> {
    this.executionCount++;
    this.lastCommandBus = commandBus;
  }
}

class ThrowingAction implements Action {
  constructor(public readonly errorMessage: string) {}

  async execute(commandBus: any): Promise<void> {
    throw new Error(this.errorMessage);
  }
}

describe('Actions', () => {
  let commandBus: CommandBus;
  let mockHandler: MockCommandHandler;

  beforeEach(() => {
    commandBus = new CommandBus();
    mockHandler = new MockCommandHandler();
    commandBus.register(MockCommand, mockHandler);
  });

  describe('SequenceAction', () => {
    it('should execute actions in sequence', async () => {
      const action1 = new MockAction('action1');
      const action2 = new MockAction('action2');
      const action3 = new MockAction('action3');
      
      const sequenceAction = new SequenceAction([action1, action2, action3]);
      
      await sequenceAction.execute(commandBus);
      
      expect(action1.executionCount).toBe(1);
      expect(action2.executionCount).toBe(1);
      expect(action3.executionCount).toBe(1);
      expect(action1.lastCommandBus).toBe(commandBus);
      expect(action2.lastCommandBus).toBe(commandBus);
      expect(action3.lastCommandBus).toBe(commandBus);
    });

    it('should handle empty action array', async () => {
      const sequenceAction = new SequenceAction([]);
      
      await expect(sequenceAction.execute(commandBus)).resolves.not.toThrow();
    });

    it('should stop execution when an action throws an error', async () => {
      const action1 = new MockAction('action1');
      const throwingAction = new ThrowingAction('Test error');
      const action3 = new MockAction('action3');
      
      const sequenceAction = new SequenceAction([action1, throwingAction, action3]);
      
      await expect(sequenceAction.execute(commandBus)).rejects.toThrow('Test error');
      
      expect(action1.executionCount).toBe(1);
      expect(action3.executionCount).toBe(0); // Should not be executed
    });

    it('should execute single action', async () => {
      const action = new MockAction('single');
      const sequenceAction = new SequenceAction([action]);
      
      await sequenceAction.execute(commandBus);
      
      expect(action.executionCount).toBe(1);
    });
  });

  describe('LoopAction', () => {
    it('should execute action specified number of times', async () => {
      const mockAction = new MockAction('loop-action');
      const loopAction = new LoopAction(3, mockAction);
      
      await loopAction.execute(commandBus);
      
      expect(mockAction.executionCount).toBe(3);
      expect(mockAction.lastCommandBus).toBe(commandBus);
    });

    it('should not execute action when times is 0', async () => {
      const mockAction = new MockAction('loop-action');
      const loopAction = new LoopAction(0, mockAction);
      
      await loopAction.execute(commandBus);
      
      expect(mockAction.executionCount).toBe(0);
    });

    it('should execute action once when times is 1', async () => {
      const mockAction = new MockAction('loop-action');
      const loopAction = new LoopAction(1, mockAction);
      
      await loopAction.execute(commandBus);
      
      expect(mockAction.executionCount).toBe(1);
    });

    it('should handle action that throws error', async () => {
      const throwingAction = new ThrowingAction('Loop error');
      const loopAction = new LoopAction(2, throwingAction);
      
      await expect(loopAction.execute(commandBus)).rejects.toThrow('Loop error');
    });

    it('should execute action multiple times with large number', async () => {
      const mockAction = new MockAction('loop-action');
      const loopAction = new LoopAction(10, mockAction);
      
      await loopAction.execute(commandBus);
      
      expect(mockAction.executionCount).toBe(10);
    });
  });

  describe('ConditionAction', () => {
    it('should execute true action when condition is true', async () => {
      const trueAction = new MockAction('true-action');
      const falseAction = new MockAction('false-action');
      
      // Simple JSON Logic: {"==": [1, 1]} should return true
      const logic = { "==": [1, 1] } as any;
      const data = {};
      
      const conditionAction = new ConditionAction(logic, data, trueAction, falseAction);
      
      await conditionAction.execute(commandBus);
      
      expect(trueAction.executionCount).toBe(1);
      expect(falseAction.executionCount).toBe(0);
    });

    it('should execute false action when condition is false', async () => {
      const trueAction = new MockAction('true-action');
      const falseAction = new MockAction('false-action');
      
      // Simple JSON Logic: {"==": [1, 2]} should return false
      const logic = { "==": [1, 2] } as any;
      const data = {};
      
      const conditionAction = new ConditionAction(logic, data, trueAction, falseAction);
      
      await conditionAction.execute(commandBus);
      
      expect(trueAction.executionCount).toBe(0);
      expect(falseAction.executionCount).toBe(1);
    });

    it('should work with data variables', async () => {
      const trueAction = new MockAction('true-action');
      const falseAction = new MockAction('false-action');
      
      // JSON Logic with data: {"==": [{"var": "age"}, 25]}
      const logic = { "==": [{ "var": "age" }, 25] } as any;
      const data = { age: 25 };
      
      const conditionAction = new ConditionAction(logic, data, trueAction, falseAction);
      
      await conditionAction.execute(commandBus);
      
      expect(trueAction.executionCount).toBe(1);
      expect(falseAction.executionCount).toBe(0);
    });

    it('should work with complex logic', async () => {
      const trueAction = new MockAction('true-action');
      const falseAction = new MockAction('false-action');
      
      // Complex logic: {"and": [{">=": [{"var": "age"}, 18]}, {"<": [{"var": "age"}, 65]}]}
      const logic = {
        "and": [
          { ">=": [{ "var": "age" }, 18] },
          { "<": [{ "var": "age" }, 65] }
        ]
      } as any;
      const data = { age: 30 };
      
      const conditionAction = new ConditionAction(logic, data, trueAction, falseAction);
      
      await conditionAction.execute(commandBus);
      
      expect(trueAction.executionCount).toBe(1);
      expect(falseAction.executionCount).toBe(0);
    });

    it('should handle invalid JSON Logic gracefully', async () => {
      const trueAction = new MockAction('true-action');
      const falseAction = new MockAction('false-action');
      
      // Invalid logic that might cause JSON Logic to throw
      const logic = { "invalid_operator": ["test"] } as any;
      const data = {};
      
      const conditionAction = new ConditionAction(logic, data, trueAction, falseAction);
      
      await expect(conditionAction.execute(commandBus)).rejects.toThrow(/Failed to evaluate JSON Logic condition/);
    });

    it('should pass commandBus to executed actions', async () => {
      const trueAction = new MockAction('true-action');
      const falseAction = new MockAction('false-action');
      
      const logic = { "==": [true, true] } as any;
      const data = {};
      
      const conditionAction = new ConditionAction(logic, data, trueAction, falseAction);
      
      await conditionAction.execute(commandBus);
      
      expect(trueAction.lastCommandBus).toBe(commandBus);
    });
  });

  describe('CommandAction', () => {
    it('should execute command through command bus', async () => {
      const command = new MockCommand('test-command');
      const commandAction = new CommandAction(command);
      
      await commandAction.execute(commandBus);
      
      expect(mockHandler.executedCommands).toHaveLength(1);
      expect(mockHandler.executedCommands[0]).toBe(command);
      expect(mockHandler.executedCommands[0]?.id).toBe('test-command');
    });

    it('should propagate command bus errors', async () => {
      // Create a command that has no registered handler
      class UnregisteredCommand implements Command {
        constructor(public readonly id: string) {}
      }
      
      const command = new UnregisteredCommand('unregistered');
      const commandAction = new CommandAction(command);
      
      await expect(commandAction.execute(commandBus)).rejects.toThrow(/No handler registered for UnregisteredCommand/);
    });

    it('should execute multiple commands in sequence', async () => {
      const command1 = new MockCommand('command1');
      const command2 = new MockCommand('command2');
      
      const commandAction1 = new CommandAction(command1);
      const commandAction2 = new CommandAction(command2);
      
      await commandAction1.execute(commandBus);
      await commandAction2.execute(commandBus);
      
      expect(mockHandler.executedCommands).toHaveLength(2);
      expect(mockHandler.executedCommands[0]?.id).toBe('command1');
      expect(mockHandler.executedCommands[1]?.id).toBe('command2');
    });
  });

  describe('Integration Tests', () => {
    it('should work with nested actions', async () => {
      const action1 = new MockAction('action1');
      const action2 = new MockAction('action2');
      const loopAction = new LoopAction(2, action1);
      const sequenceAction = new SequenceAction([loopAction, action2]);
      
      await sequenceAction.execute(commandBus);
      
      expect(action1.executionCount).toBe(2); // Executed twice in loop
      expect(action2.executionCount).toBe(1); // Executed once in sequence
    });

    it('should work with condition containing sequence and loop', async () => {
      const action1 = new MockAction('action1');
      const action2 = new MockAction('action2');
      const loopAction = new LoopAction(2, action1);
      const sequenceAction = new SequenceAction([action2]);
      
      const logic = { "==": [1, 1] } as any; // Always true
      const conditionAction = new ConditionAction(logic, {}, loopAction, sequenceAction);
      
      await conditionAction.execute(commandBus);
      
      expect(action1.executionCount).toBe(2); // True branch executed
      expect(action2.executionCount).toBe(0); // False branch not executed
    });

    it('should work with command actions in complex structures', async () => {
      const command1 = new MockCommand('cmd1');
      const command2 = new MockCommand('cmd2');
      
      const commandAction1 = new CommandAction(command1);
      const commandAction2 = new CommandAction(command2);
      
      const sequenceAction = new SequenceAction([commandAction1, commandAction2]);
      const loopAction = new LoopAction(2, sequenceAction);
      
      await loopAction.execute(commandBus);
      
      expect(mockHandler.executedCommands).toHaveLength(4); // 2 commands × 2 loops
      expect(mockHandler.executedCommands[0]?.id).toBe('cmd1');
      expect(mockHandler.executedCommands[1]?.id).toBe('cmd2');
      expect(mockHandler.executedCommands[2]?.id).toBe('cmd1');
      expect(mockHandler.executedCommands[3]?.id).toBe('cmd2');
    });
  });
});
