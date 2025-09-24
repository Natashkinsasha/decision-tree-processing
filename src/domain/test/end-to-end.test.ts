import { describe, it, beforeEach } from 'mocha';
import { expect } from 'expect';
import { DecisionTreeService } from '../service';
import { CommandBus, CommandHandler } from '../../lib/command-bus/src';
import { ActionFactoryBuilder } from '../../lib/factory/src';
import { 
  SendEmailCommand, 
  SendSmsCommand 
} from '../command';
import { 
  SendEmailActionHandler,
  SendSmsActionHandler,
  SequenceActionHandler,
  LoopActionHandler,
  ConditionActionHandler
} from '../factory';
import { ActionType } from '../factory/dto.types';
import {
  simpleEmailExample,
  simpleSmsExample,
  reminderLoopExample,
  welcomeSequenceExample,
  ageCheckExample
} from '../../example/simple-examples';
import { complexExample } from '../../example/complex-example';

// Mock handlers to capture executed commands for testing
class MockSendEmailCommandHandler implements CommandHandler<SendEmailCommand> {
  public executedCommands: Array<{sender: string, receiver: string, timestamp: number}> = [];

  async handle(command: SendEmailCommand): Promise<void> {
    this.executedCommands.push({
      sender: command.getSender(),
      receiver: command.getReceiver(),
      timestamp: Date.now()
    });
  }
}

class MockSendSmsCommandHandler implements CommandHandler<SendSmsCommand> {
  public executedCommands: Array<{phoneNumber: string, timestamp: number}> = [];

  async handle(command: SendSmsCommand): Promise<void> {
    this.executedCommands.push({
      phoneNumber: command.getPhoneNumber(),
      timestamp: Date.now()
    });
  }
}

describe('End-to-End Tests with Real Examples', () => {
  let decisionTreeService: DecisionTreeService;
  let mockEmailHandler: MockSendEmailCommandHandler;
  let mockSmsHandler: MockSendSmsCommandHandler;

  beforeEach(() => {
    // Setup CommandBus with mock handlers
    const commandBus = new CommandBus();
    mockEmailHandler = new MockSendEmailCommandHandler();
    mockSmsHandler = new MockSendSmsCommandHandler();
    
    commandBus.register(SendEmailCommand, mockEmailHandler);
    commandBus.register(SendSmsCommand, mockSmsHandler);

    // Setup ActionFactory with all domain handlers (same as in main.ts)
    const actionFactoryBuilder = new ActionFactoryBuilder<ActionType>();
    actionFactoryBuilder.addHandler('SendEmail', new SendEmailActionHandler());
    actionFactoryBuilder.addHandler('SendSms', new SendSmsActionHandler());
    actionFactoryBuilder.addHandler('Sequence', new SequenceActionHandler());
    actionFactoryBuilder.addHandler('Loop', new LoopActionHandler());
    actionFactoryBuilder.addHandler('Condition', new ConditionActionHandler());
    
    const actionFactory = actionFactoryBuilder.build();

    // Create DecisionTreeService (same as in main.ts)
    decisionTreeService = new DecisionTreeService(commandBus, actionFactory);
  });

  describe('Simple Examples from simple-examples.ts', () => {
    it('should execute simpleEmailExample correctly', async () => {
      await decisionTreeService.execute(simpleEmailExample);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.sender).toBe('noreply@example.com');
      expect(mockEmailHandler.executedCommands[0]?.receiver).toBe('user@example.com');
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });

    it('should execute simpleSmsExample correctly', async () => {
      await decisionTreeService.execute(simpleSmsExample);

      expect(mockSmsHandler.executedCommands).toHaveLength(1);
      expect(mockSmsHandler.executedCommands[0]?.phoneNumber).toBe('+1234567890');
      expect(mockEmailHandler.executedCommands).toHaveLength(0);
    });

    it('should execute reminderLoopExample correctly', async () => {
      await decisionTreeService.execute(reminderLoopExample);

      expect(mockEmailHandler.executedCommands).toHaveLength(5); // Loop times: 5
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
      
      // Verify all emails have correct sender and receiver
      mockEmailHandler.executedCommands.forEach(cmd => {
        expect(cmd.sender).toBe('reminders@example.com');
        expect(cmd.receiver).toBe('user@example.com');
      });
    });

    it('should execute welcomeSequenceExample correctly', async () => {
      await decisionTreeService.execute(welcomeSequenceExample);

      expect(mockEmailHandler.executedCommands).toHaveLength(2);
      expect(mockSmsHandler.executedCommands).toHaveLength(1);
      
      // Verify sequence order and content
      expect(mockEmailHandler.executedCommands[0]?.sender).toBe('welcome@example.com');
      expect(mockEmailHandler.executedCommands[0]?.receiver).toBe('newuser@example.com');
      
      expect(mockSmsHandler.executedCommands[0]?.phoneNumber).toBe('+1234567890');
      
      expect(mockEmailHandler.executedCommands[1]?.sender).toBe('support@example.com');
      expect(mockEmailHandler.executedCommands[1]?.receiver).toBe('newuser@example.com');
    });

    it('should execute ageCheckExample correctly (true branch)', async () => {
      // The example has user.age = 25, which is >= 18, so true branch should execute
      await decisionTreeService.execute(ageCheckExample);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.sender).toBe('adult@example.com');
      expect(mockEmailHandler.executedCommands[0]?.receiver).toBe('user@example.com');
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });

    it('should execute modified ageCheckExample correctly (false branch)', async () => {
      // Modify the age to be under 18 to test false branch
      const modifiedAgeCheck = {
        ...ageCheckExample,
        data: {
          user: {
            age: 16, // Under 18
            name: 'John',
          }
        }
      };

      await decisionTreeService.execute(modifiedAgeCheck);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.sender).toBe('minor@example.com');
      expect(mockEmailHandler.executedCommands[0]?.receiver).toBe('parent@example.com');
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });
  });

  describe('Complex Example from complex-example.ts', () => {
    it('should execute complexExample correctly with premium user', async () => {
      // The complex example has user.balance = 150 (>= 100) and user.tier = 'premium'
      // So it should execute the premium path
      await decisionTreeService.execute(complexExample);

      // Expected execution path:
      // 1. Condition: user.balance >= 100 → TRUE
      // 2. Nested Condition: user.tier === 'premium' → TRUE  
      // 3. Sequence with:
      //    - SendEmail from vip@example.com
      //    - Loop 3 times: SendSms to +1234567890
      //    - SendEmail from confirmation@example.com

      expect(mockEmailHandler.executedCommands).toHaveLength(2);
      expect(mockSmsHandler.executedCommands).toHaveLength(3);

      // Verify email commands
      expect(mockEmailHandler.executedCommands[0]?.sender).toBe('vip@example.com');
      expect(mockEmailHandler.executedCommands[0]?.receiver).toBe('user@example.com');
      
      expect(mockEmailHandler.executedCommands[1]?.sender).toBe('confirmation@example.com');
      expect(mockEmailHandler.executedCommands[1]?.receiver).toBe('user@example.com');

      // Verify SMS commands (all should be the same)
      mockSmsHandler.executedCommands.forEach(cmd => {
        expect(cmd.phoneNumber).toBe('+1234567890');
      });
    });

    it('should execute modified complexExample with standard user', async () => {
      // Modify to test standard user path (balance >= 100 but tier !== 'premium')
      const modifiedComplex = {
        ...complexExample,
        data: {
          user: {
            balance: 150,
            tier: 'standard', // Not premium
          }
        },
        trueAction: {
          ...(complexExample as any).trueAction,
          data: {
            user: {
              balance: 150,
              tier: 'standard',
            }
          }
        }
      };

      await decisionTreeService.execute(modifiedComplex);

      // Expected execution path:
      // 1. Condition: user.balance >= 100 → TRUE
      // 2. Nested Condition: user.tier === 'premium' → FALSE
      // 3. False branch: Loop 2 times SendEmail from standard@example.com

      expect(mockEmailHandler.executedCommands).toHaveLength(2);
      expect(mockSmsHandler.executedCommands).toHaveLength(0);

      // Verify both emails are from standard sender
      mockEmailHandler.executedCommands.forEach(cmd => {
        expect(cmd.sender).toBe('standard@example.com');
        expect(cmd.receiver).toBe('user@example.com');
      });
    });

    it('should execute modified complexExample with insufficient balance', async () => {
      // Modify to test insufficient balance path (balance < 100)
      const modifiedComplex = {
        ...complexExample,
        data: {
          user: {
            balance: 50, // Less than 100
            tier: 'premium',
          }
        }
      };

      await decisionTreeService.execute(modifiedComplex);

      // Expected execution path:
      // 1. Condition: user.balance >= 100 → FALSE
      // 2. False branch: SendSms to +1234567890

      expect(mockEmailHandler.executedCommands).toHaveLength(0);
      expect(mockSmsHandler.executedCommands).toHaveLength(1);
      expect(mockSmsHandler.executedCommands[0]?.phoneNumber).toBe('+1234567890');
    });
  });

  describe('Performance Tests with Real Examples', () => {
    it('should execute multiple simple examples efficiently', async () => {
      const examples = [
        simpleEmailExample,
        simpleSmsExample,
        simpleEmailExample,
        simpleSmsExample,
        simpleEmailExample
      ];

      const startTime = Date.now();
      
      for (const example of examples) {
        await decisionTreeService.execute(example);
      }
      
      const executionTime = Date.now() - startTime;

      expect(mockEmailHandler.executedCommands).toHaveLength(3);
      expect(mockSmsHandler.executedCommands).toHaveLength(2);
      expect(executionTime).toBeLessThan(1000); // Should complete within 1 second
    });

    it('should execute complex example multiple times efficiently', async () => {
      const startTime = Date.now();
      
      // Execute complex example 5 times
      for (let i = 0; i < 5; i++) {
        await decisionTreeService.execute(complexExample);
      }
      
      const executionTime = Date.now() - startTime;

      expect(mockEmailHandler.executedCommands).toHaveLength(10); // 2 emails × 5 executions
      expect(mockSmsHandler.executedCommands).toHaveLength(15); // 3 SMS × 5 executions
      expect(executionTime).toBeLessThan(2000); // Should complete within 2 seconds
    });

    it('should handle execution order correctly in sequence', async () => {
      await decisionTreeService.execute(welcomeSequenceExample);

      // Verify correct number of commands executed
      expect(mockEmailHandler.executedCommands).toHaveLength(2);
      expect(mockSmsHandler.executedCommands).toHaveLength(1);

      // Verify content of commands (order is guaranteed by sequence execution)
      expect(mockEmailHandler.executedCommands[0]?.sender).toBe('welcome@example.com');
      expect(mockEmailHandler.executedCommands[0]?.receiver).toBe('newuser@example.com');
      
      expect(mockSmsHandler.executedCommands[0]?.phoneNumber).toBe('+1234567890');
      
      expect(mockEmailHandler.executedCommands[1]?.sender).toBe('support@example.com');
      expect(mockEmailHandler.executedCommands[1]?.receiver).toBe('newuser@example.com');
    });
  });

  describe('Error Handling with Real Examples', () => {
    it('should handle corrupted simple example gracefully', async () => {
      const corruptedExample = {
        ...simpleEmailExample,
        sender: undefined // Remove required field
      };

      await expect(decisionTreeService.execute(corruptedExample)).rejects.toThrow();
    });

    it('should handle corrupted complex example gracefully', async () => {
      const corruptedComplex = {
        ...complexExample,
        logic: null // Invalid logic
      };

      await expect(decisionTreeService.execute(corruptedComplex)).rejects.toThrow();
    });

    it('should handle invalid JSON Logic in examples', async () => {
      const invalidLogicExample = {
        ...ageCheckExample,
        logic: {
          'invalid_operator': [{ var: 'user.age' }, 18]
        }
      };

      await expect(decisionTreeService.execute(invalidLogicExample)).rejects.toThrow();
    });
  });

  describe('Edge Cases with Real Examples', () => {
    it('should handle empty data in condition examples', async () => {
      const emptyDataExample = {
        ...ageCheckExample,
        data: {} // Empty data object
      };

      await decisionTreeService.execute(emptyDataExample);

      // With empty data, user.age will be undefined, so condition should be false
      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.sender).toBe('minor@example.com');
    });

    it('should handle zero loop times in examples', async () => {
      const zeroLoopExample = {
        ...reminderLoopExample,
        times: 0
      };

      await decisionTreeService.execute(zeroLoopExample);

      expect(mockEmailHandler.executedCommands).toHaveLength(0);
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });

    it('should handle very large loop times efficiently', async () => {
      const largeLoopExample = {
        ...reminderLoopExample,
        times: 50 // Increase from 5 to 50
      };

      const startTime = Date.now();
      await decisionTreeService.execute(largeLoopExample);
      const executionTime = Date.now() - startTime;

      expect(mockEmailHandler.executedCommands).toHaveLength(50);
      expect(executionTime).toBeLessThan(1000); // Should still be fast
    });
  });
});
