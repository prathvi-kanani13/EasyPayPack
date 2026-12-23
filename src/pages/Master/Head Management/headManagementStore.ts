export interface HeadLimitConfig {
    id: string;
    effectiveDate: string;
    salaryHead: string;
    branchGrade: string;
    grade: string;
    formula: string;
    minLimit: number | "";
    maxLimit: number | "";
    percentage: number | "";
    active: boolean;
    metroCity: string;
    branchWise: boolean;
}

export const initialHeadLimitConfigs: HeadLimitConfig[] = [
    {
        id: "hl-1",
        effectiveDate: "01-06-2026",
        salaryHead: "HRA",
        branchGrade: "Grade Wise - Officer",
        grade: "Officer",
        formula: "Basic + DA",
        minLimit: 1000,
        maxLimit: 99999,
        percentage: 20,
        active: true,
        metroCity: "Ahmedabad",
        branchWise: false,
    },
    {
        id: "hl-2",
        effectiveDate: "01-04-2026",
        salaryHead: "Conveyance",
        branchGrade: "Grade Wise - Manager",
        grade: "Manager",
        formula: "Basic",
        minLimit: 800,
        maxLimit: 15000,
        percentage: 10,
        active: true,
        metroCity: "Mumbai",
        branchWise: true,
    },
    {
        id: "hl-3",
        effectiveDate: "01-01-2026",
        salaryHead: "Special Allowance",
        branchGrade: "Branch Wise - Ahmedabad",
        grade: "Executive",
        formula: "Basic + DA",
        minLimit: 500,
        maxLimit: 25000,
        percentage: 15,
        active: false,
        metroCity: "Ahmedabad",
        branchWise: true,
    },
];

const STORAGE_KEY = "easypaypack_head_limit_configs";

export function getStoredHeadLimitConfigs(): HeadLimitConfig[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as HeadLimitConfig[];
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // Ignore storage read errors
    }
    return initialHeadLimitConfigs;
}

export function saveStoredHeadLimitConfigs(configs: HeadLimitConfig[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    } catch {
        // Ignore storage write errors
    }
}

export function findHeadLimitConfigById(id: string): HeadLimitConfig | undefined {
    return getStoredHeadLimitConfigs().find((item) => item.id === id);
}

export function upsertStoredHeadLimitConfig(config: HeadLimitConfig): HeadLimitConfig[] {
    const current = getStoredHeadLimitConfigs();
    const exists = current.some((item) => item.id === config.id);
    const updated = exists
        ? current.map((item) => (item.id === config.id ? config : item))
        : [config, ...current];
    saveStoredHeadLimitConfigs(updated);
    return updated;
}
