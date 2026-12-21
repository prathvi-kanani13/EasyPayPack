export interface VpfEmployeeConfig {
    empId: string;
    employeeName: string;
    branch: string;
    department: string;
    designation: string;
    selected: boolean;
    active: boolean;
    calculateOn: string;
    formula: string;
}

export interface PFConfig {
    id: string;
    effectiveDate: string;
    active: boolean;
    hrCompany: string;
    accountCompany: string;
    branch: string;
    salaryHead: string;
    formulaDescription: string;
    employerContiAc10Pct: number | "";
    employerContiAc1Pct: number | "";
    employeeContiAc1Pct: number | "";
    adminChargesAc2Pct: number | "";
    ac21Pct: number | "";
    ac22Pct: number | "";
    ac22Amount: number | "";
    pfUpperLimit: number | "";
    vpfPct: number | "";
    vpfLimitPct: number | "";
    vpfFormula: string;
    vpfEmployees: VpfEmployeeConfig[];
}

export const initialVpfEmployees: VpfEmployeeConfig[] = [
    {
        empId: "E0001",
        employeeName: "Ramesh Kumar",
        branch: "Ahmedabad",
        department: "Engineering",
        designation: "Senior Software Engineer",
        selected: true,
        active: true,
        calculateOn: "Basic",
        formula: "Basic*8.15",
    },
    {
        empId: "E0002",
        employeeName: "Suresh Patel",
        branch: "Ahmedabad",
        department: "Human Resources",
        designation: "HR Executive",
        selected: true,
        active: true,
        calculateOn: "Basic",
        formula: "Basic*8.15",
    },
    {
        empId: "E0003",
        employeeName: "Arjun Mehta",
        branch: "Mumbai",
        department: "Analytics",
        designation: "Data Analyst",
        selected: false,
        active: false,
        calculateOn: "Basic",
        formula: "Basic*8.15",
    },
    {
        empId: "E0004",
        employeeName: "Priya Sharma",
        branch: "Mumbai",
        department: "Human Resources",
        designation: "HR Executive",
        selected: true,
        active: true,
        calculateOn: "Basic",
        formula: "Basic*8.15",
    },
    {
        empId: "E0005",
        employeeName: "Neha Singh",
        branch: "Ahmedabad",
        department: "Design",
        designation: "UI/UX Designer",
        selected: false,
        active: false,
        calculateOn: "Basic",
        formula: "Basic*8.15",
    },
];

export const initialPFConfigs: PFConfig[] = [
    {
        id: "1",
        effectiveDate: "01-03-2024",
        active: true,
        hrCompany: "ACUTE INFORMATICS PVT.LTD.",
        accountCompany: "2BANKAI INFORMATICS PVT.LTD.",
        branch: "Ahmedabad",
        salaryHead: "PF",
        formulaDescription: "Basic + DA",
        employerContiAc10Pct: 8.0,
        employerContiAc1Pct: 2.0,
        employeeContiAc1Pct: 10.0,
        adminChargesAc2Pct: 1.1,
        ac21Pct: 0.5,
        ac22Pct: 0.01,
        ac22Amount: 200,
        pfUpperLimit: 999999,
        vpfPct: 8.15,
        vpfLimitPct: 10.0,
        vpfFormula: "Basic + PF + DA",
        vpfEmployees: initialVpfEmployees,
    },
    {
        id: "2",
        effectiveDate: "01-01-2025",
        active: true,
        hrCompany: "ACUTE INFORMATICS PVT.LTD.",
        accountCompany: "2BANKAI INFORMATICS PVT.LTD.",
        branch: "Mumbai",
        salaryHead: "PF",
        formulaDescription: "Basic + DA",
        employerContiAc10Pct: 8.33,
        employerContiAc1Pct: 3.67,
        employeeContiAc1Pct: 12.0,
        adminChargesAc2Pct: 0.5,
        ac21Pct: 0.5,
        ac22Pct: 0.01,
        ac22Amount: 200,
        pfUpperLimit: 50000,
        vpfPct: 8.15,
        vpfLimitPct: 12.0,
        vpfFormula: "Basic + DA",
        vpfEmployees: initialVpfEmployees,
    },
    {
        id: "3",
        effectiveDate: "01-04-2024",
        active: false,
        hrCompany: "EasyPay Pack Pvt Ltd",
        accountCompany: "ACUTE INFORMATICS PVT.LTD.",
        branch: "Gujarat Branch",
        salaryHead: "EPF",
        formulaDescription: "Basic",
        employerContiAc10Pct: 8.33,
        employerContiAc1Pct: 3.67,
        employeeContiAc1Pct: 12.0,
        adminChargesAc2Pct: 0.5,
        ac21Pct: 0.5,
        ac22Pct: 0.0,
        ac22Amount: 0,
        pfUpperLimit: 15000,
        vpfPct: 5.0,
        vpfLimitPct: 10.0,
        vpfFormula: "Basic",
        vpfEmployees: initialVpfEmployees,
    },
];

const STORAGE_KEY = "easypaypack_pf_configs";

export function getStoredPFConfigs(): PFConfig[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as PFConfig[];
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // Ignore storage read errors
    }
    return initialPFConfigs;
}

export function saveStoredPFConfigs(configs: PFConfig[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(configs));
    } catch {
        // Ignore storage write errors
    }
}

export function findPFConfigById(id: string): PFConfig | undefined {
    return getStoredPFConfigs().find((item) => item.id === id);
}

export function upsertStoredPFConfig(config: PFConfig): PFConfig[] {
    const current = getStoredPFConfigs();
    const exists = current.some((item) => item.id === config.id);
    const updated = exists
        ? current.map((item) => (item.id === config.id ? config : item))
        : [config, ...current];
    saveStoredPFConfigs(updated);
    return updated;
}
