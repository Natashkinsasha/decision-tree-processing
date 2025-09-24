import { CommandBus } from './command-bus';
import { SendEmailCommand, SendEmailHandler, SendSmsCommand, SendSmsHandler } from './commands';
import { ActionFactory } from './factory/action.factory';
import { complexExample } from './examples/complex-example';

async function main() {
  // Create and configure the command bus
  const commandBus = new CommandBus();
  commandBus.register(SendEmailCommand, new SendEmailHandler());
  commandBus.register(SendSmsCommand, new SendSmsHandler());

  // Create action from JSON and execute
  const root = ActionFactory.createAction(complexExample);
  await root.execute(commandBus);
}

// Run the example
main().catch(err => {
  console.error('Execution failed:', err);
});
