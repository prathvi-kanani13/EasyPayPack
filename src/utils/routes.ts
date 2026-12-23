export type TCategories = 'master' | 'transaction' | 'report' | 'other';

export interface RouteItem {
  route: string;
  category: TCategories;
  code: string;
  name: string;
}

export const routes: RouteItem[] = [

  // Dashboard and Screens
  { route: "/screens", category: 'other', code: 'SCR001', name: 'Screens Overview' },
  { route: "/dashboard", category: 'other', code: 'DSH001', name: 'Dashboard' },

  // Other Routes
  { route: "/probation-management", category: 'other', code: 'PRB001', name: 'Probation Management' },
  { route: "/notice-period/resignation", category: 'other', code: 'NTP001', name: 'Resignation / Notice Period' },
  { route: "/other", category: 'other', code: 'OTH001', name: 'Other Management' },

  // Master Routes
  { route: "/master", category: 'master', code: 'MST001', name: 'Master Dashboard' },

  // Transaction Routes
  { route: "/transaction", category: 'transaction', code: 'TRN001', name: 'Transaction Dashboard' },
  { route: "/salary-process", category: 'transaction', code: 'TRN002', name: 'Salary Process' },
  { route: "/leave-management", category: 'transaction', code: 'TRN003', name: 'Leave Management' },
  { route: "/da-increment", category: 'transaction', code: 'TRN004', name: 'DA Increment Process' },
  { route: "/bonus-process", category: 'transaction', code: 'TRN005', name: 'Bonus Process' },
  { route: "/closing-process", category: 'transaction', code: 'TRN006', name: 'Closing Process' },
  { route: "/income-tax", category: 'transaction', code: 'TRN007', name: 'Income Tax' },
  { route: "/pre-onboarding", category: 'transaction', code: 'TRN008', name: 'Pre-onboarding' },
  { route: "/conveyance", category: 'transaction', code: 'TRN009', name: 'Conveyance' },

  // Report Routes
  { route: "/report", category: 'report', code: 'RPT001', name: 'Report Dashboard' },

  // Letter Routes
  { route: "/letter-management", category: 'other', code: 'LTM001', name: 'Letter Management' },
  { route: "/letter/editor", category: 'other', code: 'LTE001', name: 'Letter Editor' },
  { route: "/letter/preview", category: 'other', code: 'LTP001', name: 'Letter Preview' },
  { route: "/letter/generate", category: 'other', code: 'LTG001', name: 'Letter Generator' },

  // Signature Routes
  { route: "/signature/add", category: 'other', code: 'SGA001', name: 'Add Signature' },
  { route: "/signature/list", category: 'other', code: 'SGL001', name: 'Signature List' },

  // Employee Routes
  { route: "/employee/master", category: 'master', code: 'EMP001', name: 'Employee Master' },
  { route: "/employee/add", category: 'other', code: 'EMA001', name: 'Add Employee' },

  // Grade Designation Routes
  { route: "/grade-designation/master", category: 'master', code: 'GDM001', name: 'Grade Designation Master' },
  { route: "/grade-designation/slab-list", category: 'master', code: 'GDS001', name: 'Grade Designation Slab List' },
  { route: "/grade-designation/slab-salary", category: 'master', code: 'GDS002', name: 'Grade Designation Slab Salary' },

  // Salary Head Routes
  { route: "/salary-head/master", category: 'master', code: 'SHM001', name: 'Salary Head Master' },
  { route: "/salary-head/add", category: 'master', code: 'SHA001', name: 'Add Salary Head' },
  { route: "/salary-head/edit/:id", category: 'master', code: 'SHE001', name: 'Edit Salary Head' },

  // PTAX Routes
  { route: "/ptax/master", category: 'master', code: 'PTM001', name: 'PTAX Master' },
  { route: "/ptax/add", category: 'master', code: 'PTA001', name: 'Add PTAX Configuration' },
  { route: "/ptax/edit/:id", category: 'master', code: 'PTE001', name: 'Edit PTAX Configuration' },
  { route: "/ptax/view/:id", category: 'master', code: 'PTV001', name: 'View PTAX Configuration' },

  // PF Routes
  { route: "/pf/master", category: 'master', code: 'PFM001', name: 'PF Master' },
  { route: "/pf/add", category: 'master', code: 'PFA001', name: 'Add PF Configuration' },
  { route: "/pf/edit/:id", category: 'master', code: 'PFE001', name: 'Edit PF Configuration' },
  { route: "/pf/view/:id", category: 'master', code: 'PFV001', name: 'View PF Configuration' },

  // DA Routes
  { route: "/da/master", category: 'master', code: 'DAM001', name: 'DA Master' },
  { route: "/da/add", category: 'master', code: 'DAA001', name: 'Add DA Configuration' },
  { route: "/da/edit/:id", category: 'master', code: 'DAE001', name: 'Edit DA Configuration' },
  { route: "/da/view/:id", category: 'master', code: 'DAV001', name: 'View DA Configuration' },

  // Head Management Routes
  { route: "/head-management/master", category: 'master', code: 'HMM001', name: 'Head Management' },
  { route: "/head-management/add", category: 'master', code: 'HMA001', name: 'Add Head Wise Limit' },
  { route: "/head-management/edit/:id", category: 'master', code: 'HME001', name: 'Edit Head Wise Limit' },
  { route: "/head-management/view/:id", category: 'master', code: 'HMV001', name: 'View Head Wise Limit' },
];