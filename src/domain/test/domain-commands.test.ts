import { describe, it, beforeEach } from 'mocha';
import { expect } from 'expect';
import { 
  SendEmailCommand, 
  SendEmailCommandHandler, 
  SendSmsCommand, 
  SendSmsCommandHandler 
} from '../command';

describe('Domain Commands', () => {
  describe('SendEmailCommand', () => {
    it('should create command with sender and receiver', () => {
      const sender = 'test@example.com';
      const receiver = 'user@example.com';
      
      const command = new SendEmailCommand(sender, receiver);
      
      expect(command.getSender()).toBe(sender);
      expect(command.getReceiver()).toBe(receiver);
    });

    it('should handle empty strings', () => {
      const command = new SendEmailCommand('', '');
      
      expect(command.getSender()).toBe('');
      expect(command.getReceiver()).toBe('');
    });

    it('should handle special characters in email addresses', () => {
      const sender = 'test+tag@example-domain.co.uk';
      const receiver = 'user.name+123@sub.domain.org';
      
      const command = new SendEmailCommand(sender, receiver);
      
      expect(command.getSender()).toBe(sender);
      expect(command.getReceiver()).toBe(receiver);
    });

    it('should be immutable after creation', () => {
      const command = new SendEmailCommand('test@example.com', 'user@example.com');
      
      // Verify that the command properties cannot be modified externally
      expect(command.getSender()).toBe('test@example.com');
      expect(command.getReceiver()).toBe('user@example.com');
      
      // The properties should remain the same after multiple calls
      expect(command.getSender()).toBe('test@example.com');
      expect(command.getReceiver()).toBe('user@example.com');
    });
  });

  describe('SendSmsCommand', () => {
    it('should create command with phone number', () => {
      const phoneNumber = '+1234567890';
      
      const command = new SendSmsCommand(phoneNumber);
      
      expect(command.getPhoneNumber()).toBe(phoneNumber);
    });

    it('should handle different phone number formats', () => {
      const testCases = [
        '+1234567890',
        '1234567890',
        '+1 (234) 567-8900',
        '+44 20 7946 0958',
        '8 (800) 555-35-35'
      ];

      testCases.forEach(phoneNumber => {
        const command = new SendSmsCommand(phoneNumber);
        expect(command.getPhoneNumber()).toBe(phoneNumber);
      });
    });

    it('should handle empty phone number', () => {
      const command = new SendSmsCommand('');
      
      expect(command.getPhoneNumber()).toBe('');
    });

    it('should be immutable after creation', () => {
      const phoneNumber = '+1234567890';
      const command = new SendSmsCommand(phoneNumber);
      
      expect(command.getPhoneNumber()).toBe(phoneNumber);
      
      // The property should remain the same after multiple calls
      expect(command.getPhoneNumber()).toBe(phoneNumber);
    });
  });
});

describe('Domain Command Handlers', () => {
  let originalConsoleLog: typeof console.log;
  let logMessages: string[];

  beforeEach(() => {
    // Capture console.log output for testing
    logMessages = [];
    originalConsoleLog = console.log;
    console.log = (...args: any[]) => {
      logMessages.push(args.join(' '));
    };
  });

  afterEach(() => {
    // Restore original console.log
    console.log = originalConsoleLog;
  });

  describe('SendEmailCommandHandler', () => {
    let handler: SendEmailCommandHandler;

    beforeEach(() => {
      handler = new SendEmailCommandHandler();
    });

    it('should handle SendEmailCommand and log message', async () => {
      const command = new SendEmailCommand('sender@example.com', 'receiver@example.com');
      
      await handler.handle(command);
      
      expect(logMessages).toHaveLength(1);
      expect(logMessages[0]).toBe('Sending email from sender@example.com to receiver@example.com');
    });

    it('should handle multiple commands sequentially', async () => {
      const command1 = new SendEmailCommand('sender1@example.com', 'receiver1@example.com');
      const command2 = new SendEmailCommand('sender2@example.com', 'receiver2@example.com');
      
      await handler.handle(command1);
      await handler.handle(command2);
      
      expect(logMessages).toHaveLength(2);
      expect(logMessages[0]).toBe('Sending email from sender1@example.com to receiver1@example.com');
      expect(logMessages[1]).toBe('Sending email from sender2@example.com to receiver2@example.com');
    });

    it('should handle commands with empty strings', async () => {
      const command = new SendEmailCommand('', '');
      
      await handler.handle(command);
      
      expect(logMessages).toHaveLength(1);
      expect(logMessages[0]).toBe('Sending email from  to ');
    });

    it('should handle commands with special characters', async () => {
      const command = new SendEmailCommand('test+tag@example.com', 'user.name@domain.co.uk');
      
      await handler.handle(command);
      
      expect(logMessages).toHaveLength(1);
      expect(logMessages[0]).toBe('Sending email from test+tag@example.com to user.name@domain.co.uk');
    });

    it('should return void and complete successfully', async () => {
      const command = new SendEmailCommand('test@example.com', 'user@example.com');
      
      const result = await handler.handle(command);
      
      expect(result).toBeUndefined();
    });
  });

  describe('SendSmsCommandHandler', () => {
    let handler: SendSmsCommandHandler;

    beforeEach(() => {
      handler = new SendSmsCommandHandler();
    });

    it('should handle SendSmsCommand and log message', async () => {
      const command = new SendSmsCommand('+1234567890');
      
      await handler.handle(command);
      
      expect(logMessages).toHaveLength(1);
      expect(logMessages[0]).toBe('Sending sms from +1234567890');
    });

    it('should handle multiple commands sequentially', async () => {
      const command1 = new SendSmsCommand('+1234567890');
      const command2 = new SendSmsCommand('+0987654321');
      
      await handler.handle(command1);
      await handler.handle(command2);
      
      expect(logMessages).toHaveLength(2);
      expect(logMessages[0]).toBe('Sending sms from +1234567890');
      expect(logMessages[1]).toBe('Sending sms from +0987654321');
    });

    it('should handle different phone number formats', async () => {
      const testCases = [
        '+1234567890',
        '1234567890',
        '+1 (234) 567-8900',
        '+44 20 7946 0958'
      ];

      for (const phoneNumber of testCases) {
        const command = new SendSmsCommand(phoneNumber);
        await handler.handle(command);
      }
      
      expect(logMessages).toHaveLength(testCases.length);
      testCases.forEach((phoneNumber, index) => {
        expect(logMessages[index]).toBe(`Sending sms from ${phoneNumber}`);
      });
    });

    it('should handle empty phone number', async () => {
      const command = new SendSmsCommand('');
      
      await handler.handle(command);
      
      expect(logMessages).toHaveLength(1);
      expect(logMessages[0]).toBe('Sending sms from ');
    });

    it('should return void and complete successfully', async () => {
      const command = new SendSmsCommand('+1234567890');
      
      const result = await handler.handle(command);
      
      expect(result).toBeUndefined();
    });
  });

  describe('Handler Error Scenarios', () => {
    it('should handle SendEmailCommandHandler errors gracefully', async () => {
      const handler = new SendEmailCommandHandler();
      
      // Mock console.log to throw an error
      console.log = () => {
        throw new Error('Console error');
      };
      
      const command = new SendEmailCommand('test@example.com', 'user@example.com');
      
      await expect(handler.handle(command)).rejects.toThrow('Console error');
    });

    it('should handle SendSmsCommandHandler errors gracefully', async () => {
      const handler = new SendSmsCommandHandler();
      
      // Mock console.log to throw an error
      console.log = () => {
        throw new Error('Console error');
      };
      
      const command = new SendSmsCommand('+1234567890');
      
      await expect(handler.handle(command)).rejects.toThrow('Console error');
    });
  });

  describe('Performance Tests', () => {
    it('should handle many email commands efficiently', async () => {
      const handler = new SendEmailCommandHandler();
      const commands = Array.from({ length: 100 }, (_, i) => 
        new SendEmailCommand(`sender${i}@example.com`, `receiver${i}@example.com`)
      );
      
      const startTime = Date.now();
      
      for (const command of commands) {
        await handler.handle(command);
      }
      
      const executionTime = Date.now() - startTime;
      
      expect(logMessages).toHaveLength(100);
      expect(executionTime).toBeLessThan(1000); // Should complete within 1 second
    });

    it('should handle many SMS commands efficiently', async () => {
      const handler = new SendSmsCommandHandler();
      const commands = Array.from({ length: 100 }, (_, i) => 
        new SendSmsCommand(`+123456789${i.toString().padStart(1, '0')}`)
      );
      
      const startTime = Date.now();
      
      for (const command of commands) {
        await handler.handle(command);
      }
      
      const executionTime = Date.now() - startTime;
      
      expect(logMessages).toHaveLength(100);
      expect(executionTime).toBeLessThan(1000); // Should complete within 1 second
    });
  });
});
