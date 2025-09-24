import { describe, it } from 'mocha';
import { expect } from 'expect';
import { ensure } from '../src';

describe('ensure utility', () => {
  describe('when condition is truthy', () => {
    it('should not throw for true', () => {
      expect(() => {
        ensure(true, 'This should not throw');
      }).not.toThrow();
    });

    it('should not throw for truthy string', () => {
      expect(() => {
        ensure('non-empty string', 'This should not throw');
      }).not.toThrow();
    });

    it('should not throw for truthy number', () => {
      expect(() => {
        ensure(42, 'This should not throw');
      }).not.toThrow();
    });

    it('should not throw for truthy object', () => {
      expect(() => {
        ensure({ key: 'value' }, 'This should not throw');
      }).not.toThrow();
    });

    it('should not throw for truthy array', () => {
      expect(() => {
        ensure([1, 2, 3], 'This should not throw');
      }).not.toThrow();
    });
  });

  describe('when condition is falsy', () => {
    it('should throw for false', () => {
      expect(() => {
        ensure(false, 'Expected error message');
      }).toThrow('Invalid action JSON: Expected error message');
    });

    it('should throw for null', () => {
      expect(() => {
        ensure(null, 'Null value error');
      }).toThrow('Invalid action JSON: Null value error');
    });

    it('should throw for undefined', () => {
      expect(() => {
        ensure(undefined, 'Undefined value error');
      }).toThrow('Invalid action JSON: Undefined value error');
    });

    it('should throw for empty string', () => {
      expect(() => {
        ensure('', 'Empty string error');
      }).toThrow('Invalid action JSON: Empty string error');
    });

    it('should throw for zero', () => {
      expect(() => {
        ensure(0, 'Zero value error');
      }).toThrow('Invalid action JSON: Zero value error');
    });

    it('should throw for NaN', () => {
      expect(() => {
        ensure(NaN, 'NaN value error');
      }).toThrow('Invalid action JSON: NaN value error');
    });
  });

  describe('error message formatting', () => {
    it('should include custom message in error', () => {
      const customMessage = 'Custom validation failed';
      
      expect(() => {
        ensure(false, customMessage);
      }).toThrow(`Invalid action JSON: ${customMessage}`);
    });

    it('should handle empty message', () => {
      expect(() => {
        ensure(false, '');
      }).toThrow('Invalid action JSON: ');
    });

    it('should handle message with special characters', () => {
      const specialMessage = 'Error with "quotes" and \'apostrophes\' and symbols: @#$%';
      
      expect(() => {
        ensure(false, specialMessage);
      }).toThrow(`Invalid action JSON: ${specialMessage}`);
    });
  });

  describe('type assertion behavior', () => {
    it('should allow accessing properties after successful assertion', () => {
      const obj: unknown = { name: 'test', value: 42 };
      
      ensure(obj && typeof obj === 'object' && 'name' in obj, 'Object validation failed');
      
      // After ensure, TypeScript should know that obj has the expected structure
      expect((obj as any).name).toBe('test');
    });

    it('should work with complex type assertions', () => {
      const data: unknown = {
        type: 'TestAction',
        config: {
          enabled: true,
          count: 5
        }
      };
      
      ensure(
        data && 
        typeof data === 'object' && 
        'type' in data && 
        typeof data.type === 'string' &&
        'config' in data &&
        data.config &&
        typeof data.config === 'object',
        'Complex object validation failed'
      );
      
      // Should not throw and allow property access
      expect((data as any).type).toBe('TestAction');
      expect((data as any).config.enabled).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle very long error messages', () => {
      const longMessage = 'A'.repeat(1000);
      
      expect(() => {
        ensure(false, longMessage);
      }).toThrow(`Invalid action JSON: ${longMessage}`);
    });

    it('should handle message with newlines', () => {
      const messageWithNewlines = 'Line 1\nLine 2\nLine 3';
      
      expect(() => {
        ensure(false, messageWithNewlines);
      }).toThrow(`Invalid action JSON: ${messageWithNewlines}`);
    });

    it('should work in nested calls', () => {
      const validateObject = (obj: unknown) => {
        ensure(obj && typeof obj === 'object', 'Expected object');
        ensure('id' in obj, 'Expected id property');
        ensure(typeof obj.id === 'string', 'Expected id to be string');
        return obj as { id: string };
      };
      
      expect(() => {
        validateObject(null);
      }).toThrow('Invalid action JSON: Expected object');
      
      expect(() => {
        validateObject({});
      }).toThrow('Invalid action JSON: Expected id property');
      
      expect(() => {
        validateObject({ id: 123 });
      }).toThrow('Invalid action JSON: Expected id to be string');
      
      expect(() => {
        const result = validateObject({ id: 'test' });
        expect(result.id).toBe('test');
      }).not.toThrow();
    });
  });
});
