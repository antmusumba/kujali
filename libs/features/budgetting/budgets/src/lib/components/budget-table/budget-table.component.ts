import { Component, Input, Output, EventEmitter, ViewChild, effect, signal, inject } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { Budget, BudgetRecord } from '@app/model/finance/planning/budgets';
import { ShareBudgetModalComponent } from '../share-budget-modal/share-budget-modal.component';
import { CreateBudgetModalComponent } from '../create-budget-modal/create-budget-modal.component';
import { ChildBudgetsModalComponent } from '../../modals/child-budgets-modal/child-budgets-modal.component';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  standalone: true
})
export class BudgetTableComponent {

  private _router = inject(Router);
  private _dialog = inject(MatDialog);

  @Input() budgets = signal<{ overview: BudgetRecord[], budgets: any[] }>({ overview: [], budgets: [] });
  @Input() canPromote = signal(false);
  @Output() doPromote = new EventEmitter<void>();

  dataSource = new MatTableDataSource();
  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  overviewBudgets = signal<BudgetRecord[]>([]);

  constructor() {
    // Update table whenever budgets signal changes
    effect(() => {
      const current = this.budgets();
      this.overviewBudgets.set(current.overview);
      this.dataSource.data = current.budgets;
    });
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    this.paginator?.firstPage();
  }

  promote() {
    if (this.canPromote()) this.doPromote.emit();
  }

  openShareBudgetDialog(parent: Budget | false) {
    this._dialog.open(ShareBudgetModalComponent, { width: '600px', data: parent ?? false });
  }

  openCloneBudgetDialog(parent: Budget | false) {
    this._dialog.open(CreateBudgetModalComponent, { width: '600px', data: parent ?? false });
  }

  openChildBudgetDialog(parent: Budget) {
    const children = this.overviewBudgets().find(b => b.budget.id === parent.id)?.children?.map(c => c.budget);
    this._dialog.open(ChildBudgetsModalComponent, { minWidth: '600px', data: { parent, budgets: children } });
  }

  goToDetail(budgetId: string, action: string) {
    this._router.navigate(['budgets', budgetId, action]).then(() => this._dialog.closeAll());
  }

  translateStatus(status: number) {
    switch (status) {
      case 1: return 'BUDGET.STATUS.ACTIVE';
      case 0: return 'BUDGET.STATUS.DESIGN';
      case 9: return 'BUDGET.STATUS.NO-USE';
      case -1: return 'BUDGET.STATUS.DELETED';
      default: return '';
    }
  }
}
