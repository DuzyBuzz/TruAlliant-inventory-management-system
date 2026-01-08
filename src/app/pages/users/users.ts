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
       * IDENTITY
       * ===================== */
      {
        field: 'employeeId',
        label: 'Employee ID',
        type: 'text',
        searchable: true,
        sortable: true,
        editable: true,
      },
      {
        field: 'name',
        label: 'Full Name',
        type: 'text',
        searchable: true,
        sortable: true,
        editable: true,
      },
      {
        field: 'email',
        label: 'Email',
        type: 'text',
        editable: true,
      },

      /* =====================
       * ORGANIZATION
       * ===================== */
      {
        field: 'department',
        label: 'Department',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },
      {
        field: 'position',
        label: 'Position',
        type: 'select',
        distinct: true,
        editable: true,
      },
      {
        field: 'callCenterAccount',
        label: 'Call Center Account',
        type: 'select',
        distinct: true,
        editable: true,
      },

      /* =====================
       * ACCESS CONTROL
       * ===================== */
      {
        field: 'role',
        label: 'System Role',
        type: 'select',
        distinct: true,
        editable: true,
      },
      {
        field: 'status',
        label: 'Account Status',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },

      /* =====================
       * SECURITY (HIDDEN)
       * ===================== */
      {
        field: 'password',
        label: 'Password',
        type: 'hidden',
        editable: true,
        toggleable: true,
      },

      /* =====================
       * AUDIT & METADATA
       * ===================== */
      {
        field: 'createdAt',
        label: 'Created At',
        type: 'date',
        sortable: true,
        editable: false,
        defaultValue: () => new Date().toISOString().slice(0, 10),
      },
      {
        field: 'createdBy',
        label: 'Created By',
        type: 'text',
        editable: false,
      },
      {
        field: 'lastUpdatedAt',
        label: 'Last Updated',
        type: 'date',
        sortable: true,
        editable: false,
        defaultValue: () => new Date().toISOString().slice(0, 10),
      },

    ],
  };
}
