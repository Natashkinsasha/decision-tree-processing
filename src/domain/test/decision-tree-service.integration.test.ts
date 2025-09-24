import { describe, it, beforeEach } from 'mocha';
import { expect } from 'expect';
import { DecisionTreeService } from '../service';
import { CommandBus, CommandHandler } from '../../lib/command-bus/src';
import { ActionFactoryBuilder } from '../../lib/factory/src';
import { 
  SendEmailCommand, 
  SendEmailCommandHandler, 
  SendSmsCommand, 
  SendSmsCommandHandler 
} from '../command';
import { 
  SendEmailActionHandler,
  SendSmsActionHandler,
  SequenceActionHandler,
  LoopActionHandler,
  ConditionActionHandler
} from '../factory';
import { ActionType, ActionDTO } from '../factory/dto.types';

// Mock handlers to capture executed commands for testing
class MockSendEmailCommandHandler implements CommandHandler<SendEmailCommand> {
  public executedCommands: SendEmailCommand[] = [];

  async handle(command: SendEmailCommand): Promise<void> {
    this.executedCommands.push(command);
  }
}

class MockSendSmsCommandHandler implements CommandHandler<SendSmsCommand> {
  public executedCommands: SendSmsCommand[] = [];

  async handle(command: SendSmsCommand): Promise<void> {
    this.executedCommands.push(command);
  }
}

describe('DecisionTreeService Integration Tests', () => {
  let decisionTreeService: DecisionTreeService;
  let commandBus: CommandBus;
  let mockEmailHandler: MockSendEmailCommandHandler;
  let mockSmsHandler: MockSendSmsCommandHandler;

  beforeEach(() => {
    // Setup CommandBus with mock handlers
    commandBus = new CommandBus();
    mockEmailHandler = new MockSendEmailCommandHandler();
    mockSmsHandler = new MockSendSmsCommandHandler();
    
    commandBus.register(SendEmailCommand, mockEmailHandler);
    commandBus.register(SendSmsCommand, mockSmsHandler);

    // Setup ActionFactory with all domain handlers
    const actionFactoryBuilder = new ActionFactoryBuilder<ActionType>();
    actionFactoryBuilder.addHandler('SendEmail', new SendEmailActionHandler());
    actionFactoryBuilder.addHandler('SendSms', new SendSmsActionHandler());
    actionFactoryBuilder.addHandler('Sequence', new SequenceActionHandler());
    actionFactoryBuilder.addHandler('Loop', new LoopActionHandler());
    actionFactoryBuilder.addHandler('Condition', new ConditionActionHandler());
    
    const actionFactory = actionFactoryBuilder.build();

    // Create DecisionTreeService
    decisionTreeService = new DecisionTreeService(commandBus, actionFactory);
  });

  describe('Simple Actions', () => {
    it('should execute SendEmail action', async () => {
      const emailAction: ActionDTO = {
        type: 'SendEmail',
        sender: 'test@example.com',
        receiver: 'user@example.com'
      };

      await decisionTreeService.execute(emailAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.getSender()).toBe('test@example.com');
      expect(mockEmailHandler.executedCommands[0]?.getReceiver()).toBe('user@example.com');
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });

    it('should execute SendSms action', async () => {
      const smsAction: ActionDTO = {
        type: 'SendSms',
        phoneNumber: '+1234567890'
      };

      await decisionTreeService.execute(smsAction);

      expect(mockSmsHandler.executedCommands).toHaveLength(1);
      expect(mockSmsHandler.executedCommands[0]?.getPhoneNumber()).toBe('+1234567890');
      expect(mockEmailHandler.executedCommands).toHaveLength(0);
    });
  });

  describe('Sequence Actions', () => {
    it('should execute sequence of mixed actions', async () => {
      const sequenceAction: ActionDTO = {
        type: 'Sequence',
        actions: [
          {
            type: 'SendEmail',
            sender: 'welcome@example.com',
            receiver: 'newuser@example.com'
          },
          {
            type: 'SendSms',
            phoneNumber: '+1234567890'
          },
          {
            type: 'SendEmail',
            sender: 'support@example.com',
            receiver: 'newuser@example.com'
          }
        ]
      };

      await decisionTreeService.execute(sequenceAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(2);
      expect(mockEmailHandler.executedCommands[0]?.getSender()).toBe('welcome@example.com');
      expect(mockEmailHandler.executedCommands[1]?.getSender()).toBe('support@example.com');
      
      expect(mockSmsHandler.executedCommands).toHaveLength(1);
      expect(mockSmsHandler.executedCommands[0]?.getPhoneNumber()).toBe('+1234567890');
    });

    it('should execute empty sequence without errors', async () => {
      const emptySequence: ActionDTO = {
        type: 'Sequence',
        actions: []
      };

      await decisionTreeService.execute(emptySequence);

      expect(mockEmailHandler.executedCommands).toHaveLength(0);
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });
  });

  describe('Loop Actions', () => {
    it('should execute loop action multiple times', async () => {
      const loopAction: ActionDTO = {
        type: 'Loop',
        times: 3,
        action: {
          type: 'SendEmail',
          sender: 'reminder@example.com',
          receiver: 'user@example.com'
        }
      };

      await decisionTreeService.execute(loopAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(3);
      mockEmailHandler.executedCommands.forEach(cmd => {
        expect(cmd.getSender()).toBe('reminder@example.com');
        expect(cmd.getReceiver()).toBe('user@example.com');
      });
    });

    it('should not execute loop action when times is 0', async () => {
      const loopAction: ActionDTO = {
        type: 'Loop',
        times: 0,
        action: {
          type: 'SendSms',
          phoneNumber: '+1234567890'
        }
      };

      await decisionTreeService.execute(loopAction);

      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });
  });

  describe('Condition Actions', () => {
    it('should execute true branch when condition is true', async () => {
      const conditionAction: ActionDTO = {
        type: 'Condition',
        logic: { '>=': [{ var: 'user.age' }, 18] },
        data: { user: { age: 25 } },
        trueAction: {
          type: 'SendEmail',
          sender: 'adult@example.com',
          receiver: 'user@example.com'
        },
        falseAction: {
          type: 'SendEmail',
          sender: 'minor@example.com',
          receiver: 'parent@example.com'
        }
      };

      await decisionTreeService.execute(conditionAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.getSender()).toBe('adult@example.com');
      expect(mockEmailHandler.executedCommands[0]?.getReceiver()).toBe('user@example.com');
    });

    it('should execute false branch when condition is false', async () => {
      const conditionAction: ActionDTO = {
        type: 'Condition',
        logic: { '>=': [{ var: 'user.age' }, 18] },
        data: { user: { age: 16 } },
        trueAction: {
          type: 'SendEmail',
          sender: 'adult@example.com',
          receiver: 'user@example.com'
        },
        falseAction: {
          type: 'SendEmail',
          sender: 'minor@example.com',
          receiver: 'parent@example.com'
        }
      };

      await decisionTreeService.execute(conditionAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.getSender()).toBe('minor@example.com');
      expect(mockEmailHandler.executedCommands[0]?.getReceiver()).toBe('parent@example.com');
    });

    it('should work with complex JSON Logic conditions', async () => {
      const conditionAction: ActionDTO = {
        type: 'Condition',
        logic: {
          'and': [
            { '>=': [{ var: 'user.balance' }, 100] },
            { '===': [{ var: 'user.tier' }, 'premium'] }
          ]
        },
        data: {
          user: {
            balance: 150,
            tier: 'premium'
          }
        },
        trueAction: {
          type: 'SendEmail',
          sender: 'vip@example.com',
          receiver: 'user@example.com'
        },
        falseAction: {
          type: 'SendSms',
          phoneNumber: '+1234567890'
        }
      };

      await decisionTreeService.execute(conditionAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.getSender()).toBe('vip@example.com');
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });
  });

  describe('Complex Nested Actions', () => {
    it('should execute nested sequence with loop and condition', async () => {
      const complexAction: ActionDTO = {
        type: 'Sequence',
        actions: [
          {
            type: 'SendEmail',
            sender: 'start@example.com',
            receiver: 'user@example.com'
          },
          {
            type: 'Condition',
            logic: { '===': [{ var: 'status' }, 'active'] },
            data: { status: 'active' },
            trueAction: {
              type: 'Loop',
              times: 2,
              action: {
                type: 'SendSms',
                phoneNumber: '+1234567890'
              }
            },
            falseAction: {
              type: 'SendEmail',
              sender: 'inactive@example.com',
              receiver: 'user@example.com'
            }
          },
          {
            type: 'SendEmail',
            sender: 'end@example.com',
            receiver: 'user@example.com'
          }
        ]
      };

      await decisionTreeService.execute(complexAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(2);
      expect(mockEmailHandler.executedCommands[0]?.getSender()).toBe('start@example.com');
      expect(mockEmailHandler.executedCommands[1]?.getSender()).toBe('end@example.com');
      
      expect(mockSmsHandler.executedCommands).toHaveLength(2);
      mockSmsHandler.executedCommands.forEach(cmd => {
        expect(cmd.getPhoneNumber()).toBe('+1234567890');
      });
    });

    it('should handle deeply nested conditions', async () => {
      const deeplyNestedAction: ActionDTO = {
        type: 'Condition',
        logic: { '>=': [{ var: 'level' }, 1] },
        data: { level: 2 },
        trueAction: {
          type: 'Condition',
          logic: { '>=': [{ var: 'level' }, 2] },
          data: { level: 2 },
          trueAction: {
            type: 'SendEmail',
            sender: 'level2@example.com',
            receiver: 'user@example.com'
          },
          falseAction: {
            type: 'SendEmail',
            sender: 'level1@example.com',
            receiver: 'user@example.com'
          }
        },
        falseAction: {
          type: 'SendSms',
          phoneNumber: '+1234567890'
        }
      };

      await decisionTreeService.execute(deeplyNestedAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(1);
      expect(mockEmailHandler.executedCommands[0]?.getSender()).toBe('level2@example.com');
      expect(mockSmsHandler.executedCommands).toHaveLength(0);
    });
  });

  describe('Error Handling', () => {
    it('should throw error for invalid action type', async () => {
      const invalidAction = {
        type: 'InvalidAction',
        data: 'test'
      };

      await expect(decisionTreeService.execute(invalidAction)).rejects.toThrow('Unknown action type: InvalidAction');
    });

    it('should throw error for malformed action DTO', async () => {
      const malformedAction = {
        // missing type property
        sender: 'test@example.com'
      };

      await expect(decisionTreeService.execute(malformedAction)).rejects.toThrow("Invalid action JSON: expected object with 'type' property");
    });

    it('should throw error for invalid SendEmail DTO', async () => {
      const invalidEmailAction = {
        type: 'SendEmail',
        sender: 'test@example.com'
        // missing receiver
      };

      await expect(decisionTreeService.execute(invalidEmailAction)).rejects.toThrow("Invalid action JSON: 'SendEmail' requires 'sender' and 'receiver' as strings");
    });

    it('should throw error for invalid Loop DTO', async () => {
      const invalidLoopAction = {
        type: 'Loop',
        times: -1, // negative times
        action: {
          type: 'SendSms',
          phoneNumber: '+1234567890'
        }
      };

      await expect(decisionTreeService.execute(invalidLoopAction)).rejects.toThrow("Invalid action JSON: 'Loop' requires non-negative integer 'times' and 'action'");
    });
  });

  describe('Performance and Edge Cases', () => {
    it('should handle large loop counts efficiently', async () => {
      const largeLoopAction: ActionDTO = {
        type: 'Loop',
        times: 100,
        action: {
          type: 'SendSms',
          phoneNumber: '+1234567890'
        }
      };

      const startTime = Date.now();
      await decisionTreeService.execute(largeLoopAction);
      const executionTime = Date.now() - startTime;

      expect(mockSmsHandler.executedCommands).toHaveLength(100);
      expect(executionTime).toBeLessThan(1000); // Should complete within 1 second
    });

    it('should handle complex nested structures', async () => {
      const complexNestedAction: ActionDTO = {
        type: 'Sequence',
        actions: Array.from({ length: 10 }, (_, i) => ({
          type: 'Loop' as const,
          times: 2,
          action: {
            type: 'SendEmail' as const,
            sender: `sender${i}@example.com`,
            receiver: 'user@example.com'
          }
        }))
      };

      await decisionTreeService.execute(complexNestedAction);

      expect(mockEmailHandler.executedCommands).toHaveLength(20); // 10 loops × 2 times each
    });
  });
});
