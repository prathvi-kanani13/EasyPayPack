export interface SlabRow {
    id: string;
    year: number | string;
    increment: number | string;
    basicSalary: number | string;
    basicSalaryAfterIncrement: number | string;
    efficiencyBar: boolean;
    stagnationCounter: string;
}

export interface SlabConfigRecord {
    id: string;
    grade: string;
    designation: string;
    effectiveDate: string;
    totalSlabs: number;
    status: "Active" | "Inactive";
    slabs?: SlabRow[];
}

export const initialSlabRows: SlabRow[] = [
    { id: "s0", year: 0, increment: "0.00", basicSalary: "20,000.00", basicSalaryAfterIncrement: "20,000.00", efficiencyBar: false, stagnationCounter: "" },
    { id: "s1", year: 1, increment: "2,800.00", basicSalary: "22,800.00", basicSalaryAfterIncrement: "25,992.00", efficiencyBar: false, stagnationCounter: "" },
    { id: "s2", year: 2, increment: "3,192.00", basicSalary: "25,992.00", basicSalaryAfterIncrement: "29,630.88", efficiencyBar: false, stagnationCounter: "" },
    { id: "s3", year: 3, increment: "3,638.88", basicSalary: "29,630.88", basicSalaryAfterIncrement: "33,779.20", efficiencyBar: false, stagnationCounter: "" },
    { id: "s4", year: 4, increment: "4,148.32", basicSalary: "33,779.20", basicSalaryAfterIncrement: "38,508.29", efficiencyBar: false, stagnationCounter: "" },
    { id: "s5", year: 5, increment: "4,729.09", basicSalary: "38,508.29", basicSalaryAfterIncrement: "43,899.45", efficiencyBar: false, stagnationCounter: "" },
    { id: "s6", year: 6, increment: "5,391.16", basicSalary: "43,899.45", basicSalaryAfterIncrement: "50,045.37", efficiencyBar: false, stagnationCounter: "" },
    { id: "s7", year: 7, increment: "6,145.92", basicSalary: "50,045.37", basicSalaryAfterIncrement: "57,051.72", efficiencyBar: false, stagnationCounter: "" },
];

export const initialSlabListData: SlabConfigRecord[] = [
    { id: "1", grade: "Officer", designation: "Software Developer", effectiveDate: "01-01-2026", totalSlabs: 8, status: "Active", slabs: initialSlabRows },
    { id: "2", grade: "Manager", designation: "Quality Analyst", effectiveDate: "01-01-2026", totalSlabs: 6, status: "Active", slabs: initialSlabRows.slice(0, 6) },
    { id: "3", grade: "Executive", designation: "HR Executive", effectiveDate: "01-01-2026", totalSlabs: 5, status: "Active", slabs: initialSlabRows.slice(0, 5) },
    { id: "4", grade: "Staff", designation: "Accountant", effectiveDate: "15-02-2026", totalSlabs: 4, status: "Active", slabs: initialSlabRows.slice(0, 4) },
    { id: "5", grade: "Trainee", designation: "System Administrator", effectiveDate: "01-01-2026", totalSlabs: 3, status: "Inactive", slabs: initialSlabRows.slice(0, 3) },
    { id: "6", grade: "Officer", designation: "Accountant", effectiveDate: "01-04-2026", totalSlabs: 5, status: "Active", slabs: initialSlabRows.slice(0, 5) },
    { id: "7", grade: "Manager", designation: "Software Developer", effectiveDate: "01-01-2026", totalSlabs: 8, status: "Active", slabs: initialSlabRows },
    { id: "8", grade: "Executive", designation: "Quality Analyst", effectiveDate: "01-01-2026", totalSlabs: 4, status: "Inactive", slabs: initialSlabRows.slice(0, 4) },
];

const STORAGE_KEY = "easypaypack_grade_designation_slabs";

export function getStoredSlabConfigs(): SlabConfigRecord[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as SlabConfigRecord[];
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // Ignore storage read errors
    }
    return initialSlabListData;
}

export function saveStoredSlabConfigs(records: SlabConfigRecord[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
        // Ignore storage write errors
    }
}

export function findSlabConfigById(id: string): SlabConfigRecord | undefined {
    return getStoredSlabConfigs().find((item) => item.id === id);
}

export function upsertStoredSlabConfig(record: SlabConfigRecord): SlabConfigRecord[] {
    const current = getStoredSlabConfigs();
    const exists = current.some((item) => item.id === record.id);
    const updated = exists
        ? current.map((item) => (item.id === record.id ? record : item))
        : [record, ...current];
    saveStoredSlabConfigs(updated);
    return updated;
}
