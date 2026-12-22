export type DAConfigCategoryType = "da-index-wise" | "basic-wise";
export type DAIndexRecordType = "DA Index" | "DA Limit";

export interface DAIndexDetailRow {
    id: string;
    parameterId: string;
    amount: number | "";
}

export interface DALimitDetailRow {
    id: string;
    grade: string;
    designation: string;
    parameterId: string;
    limitAmount: number | "";
    afterLimitPct: number | "";
}

export interface BasicSalarySlabRow {
    id: string;
    basicSalary: number | "";
    percentage: number | "";
}

export interface DAConfig {
    id: string;
    configCategory: DAConfigCategoryType;
    recordType: DAIndexRecordType;
    templateName: string;
    effectiveDate: string;
    category: string;
    active: boolean;
    indexDetails: DAIndexDetailRow[];
    limitDetails: DALimitDetailRow[];
    basicSlabs: BasicSalarySlabRow[];
}

export const defaultSampleLimitRows: DALimitDetailRow[] = [
    { id: "dl-1", grade: "OFF", designation: "OFF", parameterId: "1", limitAmount: 999999, afterLimitPct: 0 },
    { id: "dl-2", grade: "GM", designation: "GM", parameterId: "1", limitAmount: 999999, afterLimitPct: 0 },
    { id: "dl-3", grade: "MN", designation: "MN", parameterId: "1", limitAmount: 999999, afterLimitPct: 0 },
    { id: "dl-4", grade: "CLERK", designation: "CLERK", parameterId: "1", limitAmount: 999999, afterLimitPct: 0 },
    { id: "dl-5", grade: "SS", designation: "SS", parameterId: "1", limitAmount: 999999, afterLimitPct: 0 },
];

export const defaultSampleBasicSlabs: BasicSalarySlabRow[] = [
    { id: "bs-1", basicSalary: 5325, percentage: 0.24 },
    { id: "bs-2", basicSalary: 8475, percentage: 0.20 },
    { id: "bs-3", basicSalary: 9999999, percentage: 0.16 },
];

export const initialDAConfigs: DAConfig[] = [
    {
        id: "da-1",
        configCategory: "da-index-wise",
        recordType: "DA Index",
        templateName: "March-2026",
        effectiveDate: "01-03-2026",
        category: "General",
        active: true,
        indexDetails: [{ id: "di-1", parameterId: "1", amount: 100 }],
        limitDetails: defaultSampleLimitRows,
        basicSlabs: [],
    },
    {
        id: "da-2",
        configCategory: "da-index-wise",
        recordType: "DA Index",
        templateName: "February-2026",
        effectiveDate: "01-02-2026",
        category: "General",
        active: true,
        indexDetails: [{ id: "di-2", parameterId: "1", amount: 98 }],
        limitDetails: defaultSampleLimitRows,
        basicSlabs: [],
    },
    {
        id: "da-3",
        configCategory: "da-index-wise",
        recordType: "DA Index",
        templateName: "January-2026",
        effectiveDate: "01-01-2026",
        category: "General",
        active: true,
        indexDetails: [{ id: "di-3", parameterId: "1", amount: 95 }],
        limitDetails: defaultSampleLimitRows,
        basicSlabs: [],
    },
    {
        id: "da-4",
        configCategory: "da-index-wise",
        recordType: "DA Limit",
        templateName: "December-2025",
        effectiveDate: "01-12-2025",
        category: "General",
        active: true,
        indexDetails: [{ id: "di-4", parameterId: "1", amount: 95 }],
        limitDetails: defaultSampleLimitRows,
        basicSlabs: [],
    },
    {
        id: "da-5",
        configCategory: "da-index-wise",
        recordType: "DA Limit",
        templateName: "November-2025",
        effectiveDate: "01-11-2025",
        category: "General",
        active: false,
        indexDetails: [{ id: "di-5", parameterId: "1", amount: 92 }],
        limitDetails: defaultSampleLimitRows,
        basicSlabs: [],
    },
    {
        id: "da-6",
        configCategory: "da-index-wise",
        recordType: "DA Limit",
        templateName: "October-2025",
        effectiveDate: "01-10-2025",
        category: "General",
        active: true,
        indexDetails: [{ id: "di-6", parameterId: "1", amount: 92 }],
        limitDetails: defaultSampleLimitRows,
        basicSlabs: [],
    },
    {
        id: "da-7",
        configCategory: "da-index-wise",
        recordType: "DA Limit",
        templateName: "September-2025",
        effectiveDate: "01-09-2025",
        category: "General",
        active: true,
        indexDetails: [{ id: "di-7", parameterId: "1", amount: 90 }],
        limitDetails: defaultSampleLimitRows,
        basicSlabs: [],
    },
    {
        id: "bw-1",
        configCategory: "basic-wise",
        recordType: "DA Limit",
        templateName: "PEON",
        effectiveDate: "01-04-2025",
        category: "General",
        active: true,
        indexDetails: [],
        limitDetails: [],
        basicSlabs: defaultSampleBasicSlabs,
    },
    {
        id: "bw-2",
        configCategory: "basic-wise",
        recordType: "DA Limit",
        templateName: "CLERK",
        effectiveDate: "01-03-2025",
        category: "General",
        active: true,
        indexDetails: [],
        limitDetails: [],
        basicSlabs: defaultSampleBasicSlabs,
    },
    {
        id: "bw-3",
        configCategory: "basic-wise",
        recordType: "DA Limit",
        templateName: "STAFF",
        effectiveDate: "01-02-2025",
        category: "General",
        active: true,
        indexDetails: [],
        limitDetails: [],
        basicSlabs: defaultSampleBasicSlabs,
    },
    {
        id: "bw-4",
        configCategory: "basic-wise",
        recordType: "DA Limit",
        templateName: "SUPERVISOR",
        effectiveDate: "01-01-2025",
        category: "General",
        active: true,
        indexDetails: [],
        limitDetails: [],
        basicSlabs: defaultSampleBasicSlabs,
    },
    {
        id: "bw-5",
        configCategory: "basic-wise",
        recordType: "DA Limit",
        templateName: "SR. CLERK",
        effectiveDate: "01-12-2024",
        category: "General",
        active: false,
        indexDetails: [],
        limitDetails: [],
        basicSlabs: defaultSampleBasicSlabs,
    },
    {
        id: "bw-6",
        configCategory: "basic-wise",
        recordType: "DA Limit",
        templateName: "OFFICER",
        effectiveDate: "01-11-2024",
        category: "General",
        active: true,
        indexDetails: [],
        limitDetails: [],
        basicSlabs: defaultSampleBasicSlabs,
    },
    {
        id: "bw-7",
        configCategory: "basic-wise",
        recordType: "DA Limit",
        templateName: "MANAGER",
        effectiveDate: "01-10-2024",
        category: "General",
        active: true,
        indexDetails: [],
        limitDetails: [],
        basicSlabs: defaultSampleBasicSlabs,
    },
];

const STORAGE_KEY = "easypaypack_da_configs";

export function getStoredDAConfigs(): DAConfig[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as DAConfig[];
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // Ignore storage read errors
    }
    return initialDAConfigs;
}

export function saveStoredDAConfigs(configs: DAConfig[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    } catch {
        // Ignore storage write errors
    }
}

export function findDAConfigById(id: string): DAConfig | undefined {
    return getStoredDAConfigs().find((item) => item.id === id);
}

export function upsertStoredDAConfig(config: DAConfig): DAConfig[] {
    const current = getStoredDAConfigs();
    const exists = current.some((item) => item.id === config.id);
    const updated = exists
        ? current.map((item) => (item.id === config.id ? config : item))
        : [config, ...current];
    saveStoredDAConfigs(updated);
    return updated;
}
