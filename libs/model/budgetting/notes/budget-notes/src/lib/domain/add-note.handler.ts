
import { AddNoteToBudgetCommand } from './add-note.command';

// Simulated repository interface
export interface IBudgetNotesRepository {
  addNote(budgetId: string, content: string, createdBy: string): Promise<void>;
}