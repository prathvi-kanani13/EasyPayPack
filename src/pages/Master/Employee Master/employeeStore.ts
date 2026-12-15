export interface Employee {
    id: string;
    code: string;
    name: string;
    email: string;
    mobile: string;
    designation: string;
    department: string;
    location: string;
    doj: string;
    status: string;
    reportingManager: string;
    gender: string;
    bloodGroup: string;
    employeeType: string;
    workStatus: string;
}

export const initialEmployees: Employee[] = [
    {
        id: "1",
        code: "EMP248",
        name: "Rohan Mehta",
        email: "rohan.mehta@easypaypack.com",
        mobile: "9876543210",
        designation: "Senior Software Engineer",
        department: "Engineering",
        location: "Noida",
        doj: "15-05-2025",
        status: "Active",
        reportingManager: "John Doe",
        gender: "Male",
        bloodGroup: "O+",
        employeeType: "Full Time",
        workStatus: "Active",
    },
    {
        id: "2",
        code: "EMP247",
        name: "Sneha Kapoor",
        email: "sneha.kapoor@easypaypack.com",
        mobile: "9876543211",
        designation: "HR Executive",
        department: "Human Resources",
        location: "Delhi",
        doj: "14-05-2025",
        status: "Active",
        reportingManager: "Sarah Smith",
        gender: "Female",
        bloodGroup: "B+",
        employeeType: "Full Time",
        workStatus: "Active",
    },
    {
        id: "3",
        code: "EMP246",
        name: "Arjun Verma",
        email: "arjun.verma@easypaypack.com",
        mobile: "9876543212",
        designation: "Data Analyst",
        department: "Analytics",
        location: "Bangalore",
        doj: "12-05-2025",
        status: "Active",
        reportingManager: "Mike Johnson",
        gender: "Male",
        bloodGroup: "A+",
        employeeType: "Full Time",
        workStatus: "Active",
    },
    {
        id: "4",
        code: "EMP245",
        name: "Neha Singh",
        email: "neha.singh@easypaypack.com",
        mobile: "9876543213",
        designation: "UI/UX Designer",
        department: "Design",
        location: "Noida",
        doj: "10-05-2025",
        status: "Active",
        reportingManager: "Emma Wilson",
        gender: "Female",
        bloodGroup: "O-",
        employeeType: "Full Time",
        workStatus: "Active",
    },
    {
        id: "5",
        code: "EMP244",
        name: "Vikram Patel",
        email: "vikram.patel@easypaypack.com",
        mobile: "9876543214",
        designation: "DevOps Engineer",
        department: "Engineering",
        location: "Pune",
        doj: "08-05-2025",
        status: "Active",
        reportingManager: "David Brown",
        gender: "Male",
        bloodGroup: "B-",
        employeeType: "Full Time",
        workStatus: "Active",
    },
];

const STORAGE_KEY = "easypaypack_employees";

export function getStoredEmployees(): Employee[] {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw) as Employee[];
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch {
        // Ignore storage read errors
    }
    return initialEmployees;
}

export function saveStoredEmployees(employees: Employee[]): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch {
        // Ignore storage write errors
    }
}

export function findEmployeeById(id: string): Employee | undefined {
    return getStoredEmployees().find((emp) => emp.id === id);
}

export function upsertStoredEmployee(employee: Employee): Employee[] {
    const current = getStoredEmployees();
    const exists = current.some((emp) => emp.id === employee.id);
    const updated = exists
        ? current.map((emp) => (emp.id === employee.id ? employee : emp))
        : [employee, ...current];
    saveStoredEmployees(updated);
    return updated;
}
