export interface Slab {
    lowerLimit: number | "";
    upperLimit: number | "";
    ptaxAmount: number | "";
}

export interface PTAXConfig {
    id: string;
    effectiveDate: string;
    active: boolean;
    formulaDescription: string;
    company: string;
    branch: string;
    salaryHead: string;
    gender: string;
    slabs: Slab[];
}

export const initialPTAXConfigs: PTAXConfig[] = [
    {
        id: "1",
        effectiveDate: "01-04-2026",
        active: true,
        formulaDescription: "'Basic'+'DA'",
        company: "EasyPay Pack Pvt Ltd",
        branch: "Maharashtra Branch",
        salaryHead: "Professional Tax",
        gender: "ALL",
        slabs: [
            { lowerLimit: 1, upperLimit: 10000, ptaxAmount: 0 },
            { lowerLimit: 10001, upperLimit: 15000, ptaxAmount: 175 },
            { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 },
        ],
    },
    {
        id: "2",
        effectiveDate: "01-04-2026",
        active: true,
        formulaDescription: "'Basic'+'DA'",
        company: "EasyPay Pack Pvt Ltd",
        branch: "Gujarat Branch",
        salaryHead: "Professional Tax",
        gender: "ALL",
        slabs: [
            { lowerLimit: 1, upperLimit: 12000, ptaxAmount: 0 },
            { lowerLimit: 12001, upperLimit: 99999999, ptaxAmount: 200 },
        ],
    },
    {
        id: "3",
        effectiveDate: "01-04-2026",
        active: true,
        formulaDescription: "'Basic'+'DA'",
        company: "EasyPay Pack Pvt Ltd",
        branch: "Karnataka Branch",
        salaryHead: "Professional Tax",
        gender: "ALL",
        slabs: [
            { lowerLimit: 1, upperLimit: 15000, ptaxAmount: 0 },
            { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 },
        ],
    },
    {
        id: "4",
        effectiveDate: "01-04-2025",
        active: false,
        formulaDescription: "'Basic'",
        company: "EasyPay Pack Pvt Ltd",
        branch: "Maharashtra Branch",
        salaryHead: "Professional Tax",
        gender: "FEMALE",
        slabs: [
            { lowerLimit: 1, upperLimit: 10000, ptaxAmount: 0 },
            { lowerLimit: 10001, upperLimit: 15000, ptaxAmount: 150 },
            { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 },
        ],
    },
    {
        id: "5",
        effectiveDate: "01-06-2026",
        active: true,
        formulaDescription: "'Basic'+'DA'+'HRA'",
        company: "EasyPay Pack Pvt Ltd",
        branch: "West Bengal Branch",
        salaryHead: "Professional Tax",
        gender: "ALL",
        slabs: [
            { lowerLimit: 1, upperLimit: 10000, ptaxAmount: 0 },
            { lowerLimit: 10001, upperLimit: 12500, ptaxAmount: 90 },
            { lowerLimit: 12501, upperLimit: 15000, ptaxAmount: 110 },
            { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 },
        ],
    },
];

const STORAGE_KEY = "easypaypack_ptax_configs";

export function getStoredPTAXConfigs(): PTAXConfig[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as PTAXConfig[];
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // Ignore storage read errors
    }
    return initialPTAXConfigs;
}

export function saveStoredPTAXConfigs(configs: PTAXConfig[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    } catch {
        // Ignore storage write errors
    }
}

export function findPTAXConfigById(id: string): PTAXConfig | undefined {
    return getStoredPTAXConfigs().find((item) => item.id === id);
}

export function upsertStoredPTAXConfig(config: PTAXConfig): PTAXConfig[] {
    const current = getStoredPTAXConfigs();
    const exists = current.some((item) => item.id === config.id);
    const updated = exists
        ? current.map((item) => (item.id === config.id ? config : item))
        : [config, ...current];
    saveStoredPTAXConfigs(updated);
    return updated;
}
