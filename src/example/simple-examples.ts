import { ActionDTO } from '../domain/factory/dto.types';

export const simpleEmailExample: ActionDTO = {
  type: 'SendEmail',
  sender: 'noreply@example.com',
  receiver: 'user@example.com',
};

export const simpleSmsExample: ActionDTO = {
  type: 'SendSms',
  phoneNumber: '+1234567890',
};

export const reminderLoopExample: ActionDTO = {
  type: 'Loop',
  times: 5,
  action: {
    type: 'SendEmail',
    sender: 'reminders@example.com',
    receiver: 'user@example.com',
  },
};

export const welcomeSequenceExample: ActionDTO = {
  type: 'Sequence',
  actions: [
    {
      type: 'SendEmail',
      sender: 'welcome@example.com',
      receiver: 'newuser@example.com',
    },
    {
      type: 'SendSms',
      phoneNumber: '+1234567890',
    },
    {
      type: 'SendEmail',
      sender: 'support@example.com',
      receiver: 'newuser@example.com',
    },
  ],
};

export const ageCheckExample: ActionDTO = {
  type: 'Condition',
  logic: {
    '>=': [{ var: 'user.age' }, 18],
  },
  data: {
    user: {
      age: 25,
      name: 'John',
    },
  },
  trueAction: {
    type: 'SendEmail',
    sender: 'adult@example.com',
    receiver: 'user@example.com',
  },
  falseAction: {
    type: 'SendEmail',
    sender: 'minor@example.com',
    receiver: 'parent@example.com',
  },
};
