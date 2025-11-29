
import { AddNoteToBudgetCommand } from './add-note.command';

// Simulated repository interface
export interface IBudgetNotesRepository {
  addNote(budgetId: string, content: string, createdBy: string): Promise<void>;
}


// Command handler interface (generic)
export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export type AddNoteToBudgetResult = void;
