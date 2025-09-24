import { AdditionalOperation, RulesLogic } from 'json-logic-js';

export type ConditionDTO = {
  type: 'Condition';
  logic: RulesLogic<AdditionalOperation>;
  data: unknown;
  trueAction: ActionDTO;
  falseAction: ActionDTO;
};

export type SendEmailDTO = {
  type: 'SendEmail';
  sender: string;
  receiver: string;
};

export type SendSmsDTO = {
  type: 'SendSms';
  phoneNumber: string;
};

export type SequenceDTO = {
  type: 'Sequence';
  actions: ActionDTO[];
};

export type LoopDTO = {
  type: 'Loop';
  times: number;
  action: ActionDTO;
};

export type ActionDTO = SendEmailDTO | SendSmsDTO | SequenceDTO | LoopDTO | ConditionDTO;

export type ActionType = ActionDTO['type'];


