export type SalaryHeadCategory = "Earnings" | "Deductions" | "Statutory";

export interface SalaryHeadRecord {
    id: string;
    name: string;
    code: string;
    shortName: string;
    category: SalaryHeadCategory;
    displayOrder: number;
    status: "Active" | "Inactive";
    description: string;
    group: string;
    displayInPayslip: boolean;
    displayInSalaryRegister: boolean;
    lastModified: string;
}

export const initialSalaryHeads: SalaryHeadRecord[] = [
    { id: "1", name: "Basic Pay", code: "BASIC", shortName: "BASIC", category: "Earnings", displayOrder: 1, status: "Active", description: "Basic salary of employee.", group: "Basic Components", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "28 May 2026" },
    { id: "2", name: "Dearness Allowance", code: "DA", shortName: "DA", category: "Earnings", displayOrder: 2, status: "Active", description: "Cost of living allowance.", group: "Allowance", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "26 May 2026" },
    { id: "3", name: "House Rent Allowance", code: "HRA", shortName: "HRA", category: "Earnings", displayOrder: 3, status: "Active", description: "House rent allowance component.", group: "Allowance", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "24 May 2026" },
    { id: "4", name: "Conveyance Allowance", code: "CONV", shortName: "CONV", category: "Earnings", displayOrder: 4, status: "Active", description: "Travel allowance component.", group: "Allowance", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "23 May 2026" },
    { id: "5", name: "Special Allowance", code: "SPL", shortName: "SPL", category: "Earnings", displayOrder: 5, status: "Active", description: "Special allowance component.", group: "Allowance", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "22 May 2026" },
    { id: "6", name: "Provident Fund - Employee", code: "PFEMP", shortName: "PFEMP", category: "Deductions", displayOrder: 10, status: "Active", description: "Employee PF deduction.", group: "Statutory", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "21 May 2026" },
    { id: "7", name: "Provident Fund - Employer", code: "PFEMPLOY", shortName: "PFEMPLOY", category: "Deductions", displayOrder: 11, status: "Active", description: "Employer PF contribution.", group: "Statutory", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "20 May 2026" },
    { id: "8", name: "ESIC - Employee", code: "ESIC", shortName: "ESIC", category: "Deductions", displayOrder: 12, status: "Active", description: "Employee state insurance.", group: "Statutory", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "19 May 2026" },
    { id: "9", name: "Professional Tax", code: "PTAX", shortName: "PTAX", category: "Deductions", displayOrder: 13, status: "Active", description: "State professional tax.", group: "Statutory", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "18 May 2026" },
    { id: "10", name: "TDS", code: "TDS", shortName: "TDS", category: "Deductions", displayOrder: 14, status: "Active", description: "Tax deducted at source.", group: "Statutory", displayInPayslip: true, displayInSalaryRegister: true, lastModified: "17 May 2026" },
    { id: "11", name: "Leave Encashment", code: "LEAVE", shortName: "LEAV", category: "Statutory", displayOrder: 15, status: "Inactive", description: "Leave encashment amount.", group: "Statutory", displayInPayslip: false, displayInSalaryRegister: false, lastModified: "15 May 2026" },
];

const STORAGE_KEY = "easypaypack_salary_heads";

export function getStoredSalaryHeads(): SalaryHeadRecord[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as SalaryHeadRecord[];
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // Ignore storage read errors
    }
    return initialSalaryHeads;
}

export function saveStoredSalaryHeads(records: SalaryHeadRecord[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
        // Ignore storage write errors
    }
}

export function findSalaryHeadById(id: string): SalaryHeadRecord | undefined {
    return getStoredSalaryHeads().find((item) => item.id === id);
}

export function upsertStoredSalaryHead(record: SalaryHeadRecord): SalaryHeadRecord[] {
    const current = getStoredSalaryHeads();
    const exists = current.some((item) => item.id === record.id);
    const updated = exists
        ? current.map((item) => (item.id === record.id ? record : item))
        : [record, ...current];
    saveStoredSalaryHeads(updated);
    return updated;
}
