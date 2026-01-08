import { Component } from '@angular/core';
import { CrudTableConfig } from '../../../models/crud-table-config.model';
import { CrudTable } from '../../../shared/components/crud-table/crud-table';

@Component({
  selector: 'app-item-management',
  standalone: true,
  imports: [CrudTable],
  template: `<app-crud-table [config]="tableConfig"></app-crud-table>`,
})
export class ItemManagement {

  tableConfig: CrudTableConfig = {
    title: 'Inventory – Asset Management',
    resource: 'items',

    allowCreate: true,
    allowEdit: true,
    allowDelete: true,

    columns: [

      /* ============================
       * ASSET IDENTIFICATION
       * ============================ */
      {
        field: 'assetTag',
        label: 'Asset Tag',
        type: 'text',
        searchable: true,
        sortable: true,
        editable: true,
      },
      {
        field: 'category',
        label: 'Category',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },
      {
        field: 'brand',
        label: 'Brand',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },
      {
        field: 'model',
        label: 'Model',
        type: 'text',
        searchable: true,
        editable: true,
      },
      {
        field: 'serialNumber',
        label: 'Serial Number',
        type: 'text',
        searchable: true,
        editable: true,
      },

      /* ============================
       * TECHNICAL DETAILS
       * ============================ */
      {
        field: 'specs',
        label: 'Specifications',
        type: 'text',
        editable: true,
      },
      {
        field: 'operatingSystem',
        label: 'OS / Firmware',
        type: 'text',
        editable: true,
      },
      {
        field: 'macAddress',
        label: 'MAC Address',
        type: 'text',
        searchable: true,
        editable: true,
      },

      /* ============================
       * CONDITION & STATUS
       * ============================ */
      {
        field: 'condition',
        label: 'Condition',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },
      {
        field: 'status',
        label: 'Status',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },
      {
        field: 'warrantyExpiry',
        label: 'Warranty Expiry',
        type: 'date',
        sortable: true,
        editable: true,
      },

      /* ============================
       * LOCATION
       * ============================ */
      {
        field: 'areaCode',
        label: 'Area Code',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },
      {
        field: 'building',
        label: 'Building',
        type: 'select',
        distinct: true,
        editable: true,
      },
      {
        field: 'floor',
        label: 'Floor',
        type: 'number',
        searchable: true,
        editable: true,
      },
      {
        field: 'workstation',
        label: 'Workstation / Seat',
        type: 'text',
        editable: true,
      },
      {
        field: 'callCenterAccount',
        label: 'Call Center Account',
        type: 'select',
        distinct: true,
        searchable: true,
        editable: true,
      },

      /* ============================
       * ASSIGNMENT
       * ============================ */
      {
        field: 'assignedTo',
        label: 'Assigned To (Employee)',
        type: 'text',
        searchable: true,
        editable: true,
      },
      {
        field: 'employeeId',
        label: 'Employee ID',
        type: 'text',
        searchable: true,
        editable: true,
      },
      {
        field: 'deploymentType',
        label: 'Deployment Type',
        type: 'select',
        distinct: true,
        editable: true,
      },

      /* ============================
       * PROCUREMENT
       * ============================ */
      {
        field: 'supplier',
        label: 'Supplier',
        type: 'select',
        distinct: true,
        editable: true,
      },
      {
        field: 'purchaseOrder',
        label: 'PO Number',
        type: 'text',
        searchable: true,
        editable: true,
      },
      {
        field: 'purchaseCost',
        label: 'Purchase Cost',
        type: 'number',
        editable: true,
      },
      {
        field: 'dateBought',
        label: 'Date Bought',
        type: 'date',
        sortable: true,
        editable: true,
      },

      /* ============================
       * AUDIT
       * ============================ */
      {
        field: 'remarks',
        label: 'Remarks / Notes',
        type: 'text',
        editable: true,
      },
      {
        field: 'encodedBy',
        label: 'Encoded By',
        type: 'text',
        editable: false,
      },
      {
        field: 'encodedAt',
        label: 'Date Encoded',
        type: 'date',
        sortable: true,
        editable: false,
        defaultValue: () => new Date().toISOString().slice(0, 10),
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
