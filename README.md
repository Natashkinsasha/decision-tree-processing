# Decision Tree Processing

A TypeScript-based decision tree processing system that executes complex action workflows from JSON configurations. The system supports conditional logic, loops, sequences, and command execution with a clean separation between library infrastructure and domain logic.

## 🚀 Features

- **JSON-driven workflows**: Define complex decision trees using JSON configurations
- **Conditional logic**: Support for JSON Logic expressions with safe evaluation
- **Action types**: Sequence, Loop, Condition, and Command actions
- **Command pattern**: Extensible command system with handlers
- **Type safety**: Full TypeScript support with strict typing
- **Comprehensive testing**: 127 tests covering unit, integration, and end-to-end scenarios
- **Clean architecture**: Separation between library infrastructure and domain logic

## 📋 Table of Contents

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Action Types](#action-types)
- [Examples](#examples)
- [Testing](#testing)
- [API Reference](#api-reference)
- [Contributing](#contributing)

## 🛠 Installation

```bash
# Clone the repository
git clone <repository-url>
cd decision-tree-processing

# Install dependencies
yarn install

# Build the project
yarn build

# Run the application
yarn start
```

## ⚡ Quick Start

```typescript
import { DecisionTreeService } from './src/domain/service';
import { CommandBus } from './src/lib/command-bus/src';
import { ActionFactoryBuilder } from './src/lib/factory/src';
import { 
  SendEmailActionHandler,
  SendSmsActionHandler,
  SequenceActionHandler,
  LoopActionHandler,
  ConditionActionHandler
} from './src/domain/factory';

// Setup the system
const commandBus = new CommandBus();
const actionFactory = new ActionFactoryBuilder()
  .addHandler('SendEmail', new SendEmailActionHandler())
  .addHandler('SendSms', new SendSmsActionHandler())
  .addHandler('Sequence', new SequenceActionHandler())
  .addHandler('Loop', new LoopActionHandler())
  .addHandler('Condition', new ConditionActionHandler())
  .build();

const decisionTreeService = new DecisionTreeService(commandBus, actionFactory);

// Execute a simple workflow
const workflow = {
  type: 'SendEmail',
  sender: 'noreply@example.com',
  receiver: 'user@example.com'
};

await decisionTreeService.execute(workflow);
```

## 🏗 Architecture

The project follows a clean architecture pattern with clear separation of concerns:

### Library Layer (`src/lib/`)
Infrastructure components that provide the foundation for the system:

- **`command-bus/`**: Command pattern implementation with registration and execution
- **`action/`**: Core action interfaces and implementations
- **`factory/`**: Factory pattern for creating actions from JSON
- **`util/`**: Utility functions and type assertions

### Domain Layer (`src/domain/`)
Business logic and domain-specific implementations:

- **`command/`**: Domain commands (SendEmail, SendSms) and their handlers
- **`service/`**: DecisionTreeService for orchestrating workflow execution
- **`factory/`**: Domain-specific action handlers and DTOs

## 🎯 Action Types

### SendEmail Action
Sends an email with specified sender and receiver.

```json
{
  "type": "SendEmail",
  "sender": "noreply@example.com",
  "receiver": "user@example.com"
}
```

### SendSms Action
Sends an SMS to a specified phone number.

```json
{
  "type": "SendSms",
  "phoneNumber": "+1234567890"
}
```

### Sequence Action
Executes multiple actions in sequential order.

```json
{
  "type": "Sequence",
  "actions": [
    {
      "type": "SendEmail",
      "sender": "welcome@example.com",
      "receiver": "user@example.com"
    },
    {
      "type": "SendSms",
      "phoneNumber": "+1234567890"
    }
  ]
}
```

### Loop Action
Repeats an action a specified number of times.

```json
{
  "type": "Loop",
  "times": 3,
  "action": {
    "type": "SendEmail",
    "sender": "reminder@example.com",
    "receiver": "user@example.com"
  }
}
```

### Condition Action
Executes different actions based on JSON Logic evaluation.

```json
{
  "type": "Condition",
  "logic": {
    ">=": [{"var": "user.age"}, 18]
  },
  "data": {
    "user": {"age": 25}
  },
  "trueAction": {
    "type": "SendEmail",
    "sender": "adult@example.com",
    "receiver": "user@example.com"
  },
  "falseAction": {
    "type": "SendEmail",
    "sender": "minor@example.com",
    "receiver": "parent@example.com"
  }
}
```

## 📚 Examples

### Simple Email Example
```typescript
const simpleEmail = {
  type: 'SendEmail',
  sender: 'noreply@example.com',
  receiver: 'user@example.com'
};

await decisionTreeService.execute(simpleEmail);
```

### Welcome Sequence
```typescript
const welcomeSequence = {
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

await decisionTreeService.execute(welcomeSequence);
```

### Complex Conditional Workflow
```typescript
const complexWorkflow = {
  type: 'Condition',
  logic: {
    '>=': [{ var: 'user.balance' }, 100]
  },
  data: {
    user: {
      balance: 150,
      tier: 'premium'
    }
  },
  trueAction: {
    type: 'Condition',
    logic: {
      '===': [{ var: 'user.tier' }, 'premium']
    },
    data: {
      user: {
        balance: 150,
        tier: 'premium'
      }
    },
    trueAction: {
      type: 'Sequence',
      actions: [
        {
          type: 'SendEmail',
          sender: 'vip@example.com',
          receiver: 'user@example.com'
        },
        {
          type: 'Loop',
          times: 3,
          action: {
            type: 'SendSms',
            phoneNumber: '+1234567890'
          }
        }
      ]
    },
    falseAction: {
      type: 'SendEmail',
      sender: 'standard@example.com',
      receiver: 'user@example.com'
    }
  },
  falseAction: {
    type: 'SendSms',
    phoneNumber: '+1234567890'
  }
};

await decisionTreeService.execute(complexWorkflow);
```

## 🧪 Testing

The project includes comprehensive testing with 127 tests covering:

- **Unit tests** (70 tests): Library components, actions, command bus, factory
- **Integration tests** (57 tests): Domain services, commands, end-to-end workflows

### Running Tests

```bash
# Run all tests
yarn test

# Run tests in watch mode
yarn test:watch

# Run with coverage (if configured)
yarn test:coverage
```

### Test Structure

```
src/
├── lib/
│   ├── command-bus/test/command-bus.test.ts
│   ├── action/test/actions.test.ts
│   ├── factory/test/action-factory.test.ts
│   └── util/test/ensure.test.ts
└── domain/test/
    ├── decision-tree-service.integration.test.ts
    ├── domain-commands.test.ts
    └── end-to-end.test.ts
```

## 📖 API Reference

### DecisionTreeService

The main service for executing decision tree workflows.

```typescript
class DecisionTreeService {
  constructor(commandBus: CommandBus, actionFactory: ActionFactory)
  
  async execute(dto: unknown): Promise<void>
}
```

### CommandBus

Command pattern implementation for extensible command handling.

```typescript
class CommandBus {
  register<C extends Command>(type: Type<C>, handler: CommandHandler<C>): void
  async execute<C extends Command>(command: C): Promise<void>
}
```

### ActionFactory

Factory for creating actions from JSON configurations.

```typescript
class ActionFactory {
  constructor(handlers: Map<string, ActionHandler>)
  
  createAction(dto: unknown): Action
}
```

### ActionFactoryBuilder

Builder pattern for constructing ActionFactory instances.

```typescript
class ActionFactoryBuilder<S extends string> {
  addHandler(type: S, handler: ActionHandler): this
  build(): ActionFactory
}
```

## 🔧 Development

### Project Structure

```
src/
├── lib/                    # Library/Infrastructure layer
│   ├── command-bus/        # Command pattern implementation
│   ├── action/             # Core action types
│   ├── factory/            # Action factory
│   └── util/               # Utilities
├── domain/                 # Domain/Business layer
│   ├── command/            # Domain commands
│   ├── service/            # Domain services
│   └── factory/            # Domain action handlers
├── example/                # Example configurations
└── main.ts                 # Application entry point
```

### Adding New Action Types

1. **Define the DTO type** in `src/domain/factory/dto.types.ts`
2. **Create the action handler** in `src/domain/factory/handler/`
3. **Register the handler** in your ActionFactoryBuilder setup
4. **Add tests** for the new action type

Example:
```typescript
// 1. Define DTO
export type CustomActionDTO = {
  type: 'CustomAction';
  customProperty: string;
};

// 2. Create handler
export class CustomActionHandler implements ActionHandler {
  handle(dto: unknown, factory: ActionFactory): Action {
    // Implementation
  }
}

// 3. Register
actionFactoryBuilder.addHandler('CustomAction', new CustomActionHandler());
```

### Dependencies

- **TypeScript**: Type safety and modern JavaScript features
- **json-logic-js**: Safe expression evaluation for conditions
- **mocha**: Testing framework
- **expect**: Assertion library

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass (`yarn test`)
6. Commit your changes (`git commit -m 'Add amazing feature'`)
7. Push to the branch (`git push origin feature/amazing-feature`)
8. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [JSON Logic](https://jsonlogic.com/) for safe expression evaluation
- [TypeScript](https://www.typescriptlang.org/) for type safety
- [Mocha](https://mochajs.org/) for testing framework
