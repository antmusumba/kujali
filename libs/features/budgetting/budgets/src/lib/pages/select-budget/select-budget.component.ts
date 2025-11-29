import { Component, effect, computed, signal, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { combineLatest } from 'rxjs';

import { Logger } from '@iote/bricks-angular';
import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', '../../components/budget-view-styles.scss'],
  standalone: true
})
export class SelectBudgetPageComponent {

  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);

  showFilter = signal(false);

  // Signals instead of observables
  overview$ = signal<OrgBudgetsOverview | null>(null);
  sharedBudgets$ = signal<any[]>([]);
  allBudgets$ = signal<{ overview: BudgetRecord[], budgets: any[] }>({ overview: [], budgets: [] });

  // Derived / computed budgets
  allBudgetsComputed = computed(() => this.allBudgets$.peek());

  constructor() {
    this.loadData();
  }

  private loadData() {
    // Convert RxJS streams to signals
    combineLatest([this._orgBudgets$$.get(), this._budgets$$.get()]).subscribe(([overview, budgets]) => {
      const flatOverview = __flatMap(overview);
      const flatBudgets = __flatMap(budgets);
      const transformedBudgets = flatBudgets.map((b: any) => {
        b.endYear = b.startYear + b.duration - 1;
        return b;
      });
      this.allBudgets$.set({ overview: flatOverview.overview, budgets: transformedBudgets });
    });
  }

  applyFilter(value: string) {
    this.showFilter.set(!!value);
  }

  openDialog(parent: Budget | false) {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });
  }

  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }

  setActive(record: BudgetRecord) {
    const toSave = ___cloneDeep(record.budget);
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;
    toSave.status = BudgetStatus.InUse;

    (<any>record).updating = true;
    this._budgets$$.update(toSave).subscribe(() => {
      (<any>record).updating = false;
      this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as active.`);
    });
  }
}
