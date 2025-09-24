export interface Type<T = any> extends Function {
    new (...args: any[]): T;
}

export interface Command{}

export interface CommandHandler<C extends Command> {
    handle(command: C): Promise<void>;
}

export class CommandBus {
    private readonly handlers = new Map<Function, CommandHandler<Command>>();

    public register<C extends Command>(type: Type<C>, handler: CommandHandler<C>): void {
        this.handlers.set(type, handler);
    }

    public async execute<C extends Command>(command: C): Promise<void> {
        const ctor = command.constructor as Function;
        const handler = this.handlers.get(ctor);
        if (!handler) throw new Error(`No handler registered for ${ctor.name}`);
        await handler.handle(command);
    }
}



export interface Action<C extends Command = Command> {
    execute(commandBus: CommandBus): Promise<void>;

}

export class SequenceAction implements Action {
    constructor(private readonly actions: Action[]) {}
    async execute(commandBus: CommandBus): Promise<void> {
        for (const action of this.actions) await action.execute(commandBus);
    }
}

export class LoopAction implements Action {
    constructor(private readonly times: number, private readonly action: Action) {}
    async execute(commandBus: CommandBus): Promise<void> {
        for (let i = 0; i < this.times; i++) {
            await this.action.execute(commandBus);
        }
    }
}

export class CommandAction implements Action {
    constructor(private readonly command: Command) {}
    async execute(commandBus: CommandBus): Promise<void> {
        await commandBus.execute(this.command)
    }

}

export class SendEmailCommand implements Command{
    constructor(private readonly sender: string, private readonly receiver: string) {
    }
    public getSender(): string {
        return this.sender;
    }
    public getReceiver(): string {
        return this.receiver;
    }
}

export class SendEmailHandler implements CommandHandler<SendEmailCommand>{
    public async handle(command: SendEmailCommand): Promise<void> {
        console.log(`Sending email from ${command.getSender()} to ${command.getReceiver()}`)
        return;
    }
}

export class SendSmsCommand implements Command{
    constructor(private readonly phoneNumber: string) {
    }
    public getPhoneNumber(): string {
        return this.phoneNumber;
    }
}

export class SendSmsHandler implements CommandHandler<SendSmsCommand>{
    public async handle(command: SendSmsCommand): Promise<void> {
        console.log(`Sending sms from ${command.getPhoneNumber()}`)
        return;
    }
}

const commandBus = new CommandBus();
commandBus.register(SendEmailCommand, new SendEmailHandler());


type SendEmailDTO = { type: 'SendEmail'; sender: string; receiver: string };
type SendSmsDTO   = { type: 'SendSms';   phoneNumber: string };
type SequenceDTO  = { type: 'Sequence';  actions: ActionDTO[] };
type LoopDTO      = { type: 'Loop';      times: number; action: ActionDTO };

type ActionDTO = SendEmailDTO | SendSmsDTO | SequenceDTO | LoopDTO;

function ensure<T extends object>(
    cond: unknown,
    msg: string
): asserts cond {
    if (!cond) throw new Error(`Invalid action JSON: ${msg}`);
}

class ActionFactory {
    static createAction(dto: unknown): Action {
        ensure(dto && typeof dto === 'object' && 'type' in dto,
            `Invalid action JSON: expected object with 'type' property`);
        switch (dto.type) {
            case 'SendEmail': {
                ensure('sender' in dto && typeof dto.sender === 'string' && 'receiver' in dto && typeof dto.receiver === 'string',
                    `'SendEmail' requires 'sender' and 'receiver' as strings`);
                return new CommandAction(new SendEmailCommand(dto.sender, dto.receiver));
            }
            case 'SendSms': {
                ensure('phoneNumber' in dto && typeof dto.phoneNumber === 'string', `'SendSms' requires 'phoneNumber' as string`);
                return new CommandAction(new SendSmsCommand(dto.phoneNumber));
            }
            case 'Sequence': {
                ensure('actions' in dto && Array.isArray(dto.actions), `'Sequence' requires 'actions' array`);
                const children = dto.actions.map(ActionFactory.createAction);
                return new SequenceAction(children);
            }
            case 'Loop': {
                ensure('times' in dto && typeof dto.times === 'number' && dto.times >= 0 && 'action' in dto,`'Loop' requires non-negative integer 'times'`);
                const child = ActionFactory.createAction(dto.action);
                return new LoopAction(dto.times, child);
            }
            default: {
                throw new Error(`Unknown action type: ${dto?.type}`);
            }
        }
    }
}

async function main(json: string) {
    const parsed = JSON.parse(json);
    const root = ActionFactory.createAction(parsed);

    const commandBus = new CommandBus();
    commandBus.register(SendEmailCommand, new SendEmailHandler());
    commandBus.register(SendSmsCommand,   new SendSmsHandler());

    await root.execute(commandBus);
}

const json = JSON.stringify({
    type: 'Sequence',
    actions: [
        { type: 'SendEmail', sender: 'noreply@example.com', receiver: 'user@example.com' },
        {
            type: 'Loop',
            times: 3,
            action: { type: 'SendSms', phoneNumber: '+1234567890' }
        },
        {
            type: 'Sequence',
            actions: [
                { type: 'SendEmail', sender: 'ops@example.com', receiver: 'admin@example.com' },
                { type: 'SendSms', phoneNumber: '+1987654321' }
            ]
        }
    ]
} satisfies ActionDTO);

main(json).catch(err => {
    console.error('Execution failed:', err);
});