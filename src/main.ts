import {
  SendEmailCommand,
  SendEmailHandler,
  SendSmsCommand,
  SendSmsHandler,
} from './domain/command';
import { DecisionTreeService } from './domain/service';
import { complexExample } from './example/complex-example';
import { CommandBus } from './lib/command-bus';
import { ActionFactoryBuilder } from './lib/factory';

async function main() {
  const commandBus = new CommandBus();
  commandBus.register(SendEmailCommand, new SendEmailHandler());
  commandBus.register(SendSmsCommand, new SendSmsHandler());

  const actionFactory = new ActionFactoryBuilder().build();

  const decisionTreeService = new DecisionTreeService(commandBus, actionFactory);

  console.log('=== Using DecisionTreeService ===');
  console.log('Executing action tree from JSON configuration...');
  await decisionTreeService.execute(complexExample);
  console.log('\n=== All operations completed successfully! ===');
}

main().catch(err => {
  console.error('Execution failed:', err);
});
