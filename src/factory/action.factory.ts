import { is_logic } from 'json-logic-js';
import { Action } from '../actions';
import { SequenceAction, LoopAction, ConditionAction, CommandAction } from '../actions';
import { SendEmailCommand, SendSmsCommand } from '../commands';

export * from './dto.types';

function ensure(cond: unknown, msg: string): asserts cond {
  if (!cond) {
    throw new Error(`Invalid action JSON: ${msg}`);
  }
}

export class ActionFactory {
  static createAction(dto: unknown): Action {
    ensure(
      dto && typeof dto === 'object' && 'type' in dto,
      `Invalid action JSON: expected object with 'type' property`
    );

    switch (dto.type) {
      case 'SendEmail': {
        ensure(
          'sender' in dto &&
            typeof dto.sender === 'string' &&
            'receiver' in dto &&
            typeof dto.receiver === 'string',
          `'SendEmail' requires 'sender' and 'receiver' as strings`
        );
        return new CommandAction(new SendEmailCommand(dto.sender, dto.receiver));
      }

      case 'SendSms': {
        ensure(
          'phoneNumber' in dto && typeof dto.phoneNumber === 'string',
          `'SendSms' requires 'phoneNumber' as string`
        );
        return new CommandAction(new SendSmsCommand(dto.phoneNumber));
      }

      case 'Sequence': {
        ensure(
          'actions' in dto && Array.isArray(dto.actions),
          `'Sequence' requires 'actions' array`
        );
        const children = dto.actions.map(ActionFactory.createAction);
        return new SequenceAction(children);
      }

      case 'Loop': {
        ensure(
          'times' in dto && typeof dto.times === 'number' && dto.times >= 0 && 'action' in dto,
          `'Loop' requires non-negative integer 'times'`
        );
        const child = ActionFactory.createAction(dto.action);
        return new LoopAction(dto.times, child);
      }

      case 'Condition': {
        ensure(
          'logic' in dto && is_logic(dto.logic) && 'trueAction' in dto && 'falseAction' in dto,
          `'Condition' requires 'logic', 'trueAction', and 'falseAction'`
        );
        const trueAction = ActionFactory.createAction(dto.trueAction);
        const falseAction = ActionFactory.createAction(dto.falseAction);
        const data = 'data' in dto ? dto.data : {};
        return new ConditionAction(dto.logic, data, trueAction, falseAction);
      }

      default: {
        throw new Error(`Unknown action type: ${(dto as any)?.type}`);
      }
    }
  }
}
