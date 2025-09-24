import { CommandBus } from './command-bus';
import { SendEmailCommand, SendEmailHandler, SendSmsCommand, SendSmsHandler } from './commands';
import { complexExample } from './examples/complex-example';
import { DecisionTreeService } from './services';

async function main() {
  const commandBus = new CommandBus();
  commandBus.register(SendEmailCommand, new SendEmailHandler());
  commandBus.register(SendSmsCommand, new SendSmsHandler());

  const decisionTreeService = new DecisionTreeService(commandBus);

  console.log('=== Using DecisionTreeService ===');
  console.log('Executing action tree from JSON configuration...');
  await decisionTreeService.execute(complexExample);
  console.log('\n=== All operations completed successfully! ===');
}

main().catch(err => {
  console.error('Execution failed:', err);
});
