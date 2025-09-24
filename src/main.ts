import {
  SendEmailCommand,
  SendEmailCommandHandler,
  SendSmsCommand,
  SendSmsCommandHandler,
} from './domain/command';
import { DecisionTreeService } from './domain/service';
import { complexExample } from './example/complex-example';
import { CommandBus } from './lib/command-bus/src';
import { ActionFactoryBuilder, ActionType } from './lib/factory/src';
import { SendEmailActionHandler } from './domain/factory';
import { SendSmsActionHandler } from './domain/factory';
import { SequenceActionHandler } from './domain/factory';
import { LoopActionHandler } from './domain/factory';
import { ConditionActionHandler } from './domain/factory';

async function main() {
  const commandBus = new CommandBus();
  commandBus.register(SendEmailCommand, new SendEmailCommandHandler());
  commandBus.register(SendSmsCommand, new SendSmsCommandHandler());

  const actionFactoryBuilder = new ActionFactoryBuilder<ActionType>();

  actionFactoryBuilder.addHandler('SendEmail', new SendEmailActionHandler());
  actionFactoryBuilder.addHandler('SendSms', new SendSmsActionHandler());
  actionFactoryBuilder.addHandler('Sequence', new SequenceActionHandler());
  actionFactoryBuilder.addHandler('Loop', new LoopActionHandler());
  actionFactoryBuilder.addHandler('Condition', new ConditionActionHandler());
  const actionFactory = actionFactoryBuilder.build();

  const decisionTreeService = new DecisionTreeService(commandBus, actionFactory);

  console.log('=== Using DecisionTreeService ===');
  console.log('Executing action tree from JSON configuration...');
  await decisionTreeService.execute(complexExample);
  console.log('\n=== All operations completed successfully! ===');
}

main().catch(err => {
  console.error('Execution failed:', err);
});
