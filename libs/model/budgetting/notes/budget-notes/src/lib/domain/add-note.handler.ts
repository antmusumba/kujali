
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


// Handler class
export class AddNoteToBudgetHandler implements ICommandHandler<AddNoteToBudgetCommand> {
  constructor(private readonly repository: IBudgetNotesRepository) {}

  async execute(command: AddNoteToBudgetCommand): Promise<AddNoteToBudgetResult> {
    const { budgetId, content, createdBy } = command;

    // Simple validation
    if (!budgetId) throw new Error('Budget ID is required');
    if (!content || content.trim() === '') throw new Error('Content cannot be empty');
    if (!createdBy) throw new Error('CreatedBy is required');

    // Call repository
    await this.repository.addNote(budgetId, content, createdBy);
  }
}