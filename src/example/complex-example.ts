import { ActionDTO } from '../domain/factory/dto.types';

export const complexExample: ActionDTO = {
  type: 'Condition',
  logic: {
    '>=': [{ var: 'user.balance' }, 100],
  },
  data: {
    user: {
      balance: 150,
      tier: 'premium',
    },
  },
  trueAction: {
    type: 'Condition',
    logic: {
      '===': [{ var: 'user.tier' }, 'premium'],
    },
    data: {
      user: {
        balance: 150,
        tier: 'premium',
      },
    },
    trueAction: {
      type: 'Sequence',
      actions: [
        {
          type: 'SendEmail',
          sender: 'vip@example.com',
          receiver: 'user@example.com',
        },
        {
          type: 'Loop',
          times: 3,
          action: {
            type: 'SendSms',
            phoneNumber: '+1234567890',
          },
        },
        {
          type: 'SendEmail',
          sender: 'confirmation@example.com',
          receiver: 'user@example.com',
        },
      ],
    },
    falseAction: {
      type: 'Loop',
      times: 2,
      action: {
        type: 'SendEmail',
        sender: 'standard@example.com',
        receiver: 'user@example.com',
      },
    },
  },
  falseAction: {
    type: 'SendSms',
    phoneNumber: '+1234567890',
  },
};
