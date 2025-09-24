import { describe, it } from 'mocha';
import { expect } from 'expect';
import { CommandBus, Command, CommandHandler } from '../src';

// Test command classes
class TestCommand implements Command {
  constructor(public readonly message: string) {}
}

class AnotherTestCommand implements Command {
  constructor(public readonly value: number) {}
}

// Test handlers
class TestCommandHandler implements CommandHandler<TestCommand> {
  public lastHandledCommand?: TestCommand;
  public callCount = 0;

  async handle(command: TestCommand): Promise<void> {
    this.lastHandledCommand = command;
    this.callCount++;
  }
}

class AnotherTestCommandHandler implements CommandHandler<AnotherTestCommand> {
  public lastHandledCommand?: AnotherTestCommand;
  public callCount = 0;

  async handle(command: AnotherTestCommand): Promise<void> {
    this.lastHandledCommand = command;
    this.callCount++;
  }
}

class ThrowingCommandHandler implements CommandHandler<TestCommand> {
  async handle(command: TestCommand): Promise<void> {
    throw new Error('Handler error');
  }
}

describe('CommandBus', () => {
  let commandBus: CommandBus;

  beforeEach(() => {
    commandBus = new CommandBus();
  });

  describe('register', () => {
    it('should register a command handler', () => {
      const handler = new TestCommandHandler();
      
      expect(() => {
        commandBus.register(TestCommand, handler);
      }).not.toThrow();
    });

    it('should allow registering multiple handlers for different commands', () => {
      const testHandler = new TestCommandHandler();
      const anotherHandler = new AnotherTestCommandHandler();
      
      expect(() => {
        commandBus.register(TestCommand, testHandler);
        commandBus.register(AnotherTestCommand, anotherHandler);
      }).not.toThrow();
    });
  });

  describe('execute', () => {
    it('should execute registered command handler', async () => {
      const handler = new TestCommandHandler();
      const command = new TestCommand('test message');
      
      commandBus.register(TestCommand, handler);
      
      await commandBus.execute(command);
      
      expect(handler.callCount).toBe(1);
      expect(handler.lastHandledCommand).toBe(command);
      expect(handler.lastHandledCommand?.message).toBe('test message');
    });

    it('should execute correct handler for different command types', async () => {
      const testHandler = new TestCommandHandler();
      const anotherHandler = new AnotherTestCommandHandler();
      
      commandBus.register(TestCommand, testHandler);
      commandBus.register(AnotherTestCommand, anotherHandler);
      
      const testCommand = new TestCommand('test');
      const anotherCommand = new AnotherTestCommand(42);
      
      await commandBus.execute(testCommand);
      await commandBus.execute(anotherCommand);
      
      expect(testHandler.callCount).toBe(1);
      expect(testHandler.lastHandledCommand?.message).toBe('test');
      
      expect(anotherHandler.callCount).toBe(1);
      expect(anotherHandler.lastHandledCommand?.value).toBe(42);
    });

    it('should throw error when no handler is registered', async () => {
      const command = new TestCommand('test');
      
      await expect(commandBus.execute(command)).rejects.toThrow(
        'No handler registered for TestCommand'
      );
    });

    it('should propagate handler errors', async () => {
      const handler = new ThrowingCommandHandler();
      const command = new TestCommand('test');
      
      commandBus.register(TestCommand, handler);
      
      await expect(commandBus.execute(command)).rejects.toThrow('Handler error');
    });

    it('should handle multiple executions of the same command type', async () => {
      const handler = new TestCommandHandler();
      
      commandBus.register(TestCommand, handler);
      
      await commandBus.execute(new TestCommand('first'));
      await commandBus.execute(new TestCommand('second'));
      
      expect(handler.callCount).toBe(2);
      expect(handler.lastHandledCommand?.message).toBe('second');
    });
  });
});
