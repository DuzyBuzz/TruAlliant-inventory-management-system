import { Component } from '@angular/core';
import { CrudTableConfig } from '../../models/crud-table-config.model';
import { CrudTable } from '../../shared/components/crud-table/crud-table';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CrudTable],
  template: `<app-crud-table [config]="tableConfig"></app-crud-table>`
})
export class Users {

  tableConfig: CrudTableConfig = {
    title: 'Users Management',
    resource: 'users',

    allowCreate: true,
    allowEdit: true,
    allowDelete: true,

    columns: [

      /* =====================
       * BASIC INFO
       * ===================== */
      {
        field: 'name',
        label: 'Name',
        type: 'text',
        searchable: true,
        sortable: true,
        editable: true,
      },
      {
        field: 'email',
        label: 'Email',
        type: 'text',
        searchable: true,
        editable: true,
      },

      /* =====================
       * ROLE (FLEXIBLE DROPDOWN)
       * ===================== */
      {
        field: 'role',
        label: 'Role',
        type: 'select',
        distinct: true,        // 🔥 DISTINCT-BASED OPTIONS
        searchable: true,
        editable: true,
      },

      /* =====================
       * PASSWORD (HIDDEN)
       * ===================== */
      {
        field: 'password',
        label: 'Password',
        type: 'text',
        editable: true,
      },



      /* =====================
       * METADATA
       * ===================== */
      {
        field: 'createdAt',
        label: 'Created Date',
        type: 'date',
        sortable: true,
        editable: false,
        defaultValue: () => new Date().toISOString().slice(0, 10),
      },

    ],
  };
}
