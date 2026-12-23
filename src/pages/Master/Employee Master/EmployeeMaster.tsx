/* eslint-disable react-hooks/incompatible-library */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DatePickerInput } from "@/components/DatePickerInput";
import { DataTable } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import { getCoreRowModel, getPaginationRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Edit2, Eye, FileText, Plus, Search, Upload, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { useAlert } from "@/context/AlertContext";
import { ImportDialog } from "@/components/ImportDialog";
import { downloadSampleExcel } from "@/utils/excelImport";
import { type Employee, getStoredEmployees, saveStoredEmployees } from "./employeeStore";

interface EmployeeFilters {
    search: string;
    status: string;
    department: string;
    designation: string;
    location: string;
    employeeType: string;
    doj: string;
    reportingManager: string;
    gender: string;
    bloodGroup: string;
    workStatus: string;
}

const emptyFilters: EmployeeFilters = {
    search: "",
    status: "",
    department: "",
    designation: "",
    location: "",
    employeeType: "",
    doj: "",
    reportingManager: "",
    gender: "",
    bloodGroup: "",
    workStatus: "",
};

const matchesSelectFilter = (value: string, filter: string) =>
    !filter || filter === "All" || value === filter;

export default function EmployeeMaster() {
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [employees, setEmployees] = useState<Employee[]>(() => getStoredEmployees());
    const [importDialogOpen, setImportDialogOpen] = useState(false);

    const employeeSampleHeaders = [
        "Employee Code",
        "Employee Name",
        "Email",
        "Mobile",
        "Designation",
        "Department",
        "Location",
        "Employee Type",
        "DOJ",
        "Reporting Manager",
        "Gender",
        "Blood Group",
        "Work Status",
        "Status",
    ];
    const employeeSampleRows = [
        [
            "EMP250",
            "Amit Shah",
            "amit.shah@easypaypack.com",
            "9876543299",
            "Software Engineer",
            "Engineering",
            "Noida",
            "Full Time",
            "01-01-2026",
            "John Doe",
            "Male",
            "O+",
            "Active",
            "Active",
        ],
    ];

    const handleOpenImport = () => {
        downloadSampleExcel("employee-import-sample.xlsx", employeeSampleHeaders, employeeSampleRows);
        setImportDialogOpen(true);
    };

    const [draftFilters, setDraftFilters] = useState<EmployeeFilters>(emptyFilters);
    const [appliedFilters, setAppliedFilters] = useState<EmployeeFilters>(emptyFilters);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const updateDraftFilter = <K extends keyof EmployeeFilters>(key: K, value: EmployeeFilters[K]) => {
        setDraftFilters((prev) => ({ ...prev, [key]: value }));
    };

    const applyFilters = () => {
        setAppliedFilters(draftFilters);
        setPageIndex(0);
    };

    const filteredData = useMemo(() => {
        return employees.filter((item) => {
            const searchTerm = appliedFilters.search.trim().toLowerCase();
            const matchesSearch =
                !searchTerm ||
                item.code.toLowerCase().includes(searchTerm) ||
                item.name.toLowerCase().includes(searchTerm) ||
                item.email.toLowerCase().includes(searchTerm) ||
                item.mobile.toLowerCase().includes(searchTerm);

            const matchesDoj = !appliedFilters.doj || item.doj === appliedFilters.doj;

            return (
                matchesSearch &&
                matchesDoj &&
                matchesSelectFilter(item.status, appliedFilters.status) &&
                matchesSelectFilter(item.department, appliedFilters.department) &&
                matchesSelectFilter(item.designation, appliedFilters.designation) &&
                matchesSelectFilter(item.location, appliedFilters.location) &&
                matchesSelectFilter(item.employeeType, appliedFilters.employeeType) &&
                matchesSelectFilter(item.reportingManager, appliedFilters.reportingManager) &&
                matchesSelectFilter(item.gender, appliedFilters.gender) &&
                matchesSelectFilter(item.bloodGroup, appliedFilters.bloodGroup) &&
                matchesSelectFilter(item.workStatus, appliedFilters.workStatus)
            );
        });
    }, [employees, appliedFilters]);

    const columns = useMemo<ColumnDef<Employee>[]>(
        () => [
            {
                accessorKey: "code",
                header: "EMPLOYEE CODE",
            },
            {
                accessorKey: "name",
                header: "EMPLOYEE NAME",
            },
            {
                accessorKey: "email",
                header: "EMAIL",
            },
            {
                accessorKey: "mobile",
                header: "MOBILE",
            },
            {
                accessorKey: "designation",
                header: "DESIGNATION",
            },
            {
                accessorKey: "department",
                header: "DEPARTMENT",
            },
            {
                accessorKey: "location",
                header: "LOCATION",
            },
            {
                accessorKey: "employeeType",
                header: "EMPLOYEE TYPE",
            },
            {
                accessorKey: "doj",
                header: "DOJ",
            },
            {
                accessorKey: "reportingManager",
                header: "REPORTING MANAGER",
            },
            {
                accessorKey: "gender",
                header: "GENDER",
            },
            {
                accessorKey: "bloodGroup",
                header: "BLOOD GROUP",
            },
            {
                accessorKey: "workStatus",
                header: "WORK STATUS",
            },
            {
                accessorKey: "status",
                header: "STATUS",
                cell: ({ row }) => {
                    const status = row.original.status;
                    return (
                        <Badge className={`${status === "Active"
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                            }`}>
                            {status}
                        </Badge>
                    );
                },
            },
            {
                id: "actions",
                header: "Actions",
                cell: ({ row }) => (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-500 hover:text-theme hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/employee/view/${row.original.id}`, {
                                    state: { employee: row.original, mode: "view" },
                                });
                            }}
                            title="View Employee"
                        >
                            <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-yellow-600 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950/20 rounded-md cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/employee/edit/${row.original.id}`, {
                                    state: { employee: row.original, mode: "edit" },
                                });
                            }}
                            title="Edit Employee"
                        >
                            <Edit2 className="w-4 h-4" />
                        </Button>
                    </div>
                ),
            },
        ],
        [navigate]
    );

    const table = useReactTable({
        data: filteredData,
        columns,
        state: {
            pagination: {
                pageIndex,
                pageSize,
            },
        },
        onPaginationChange: (newPagination) => {
            if (typeof newPagination === "function") {
                const next = newPagination({ pageIndex, pageSize });
                setPageIndex(next.pageIndex);
                setPageSize(next.pageSize);
            } else {
                setPageIndex(newPagination.pageIndex);
                setPageSize(newPagination.pageSize);
            }
        },
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    const hasActiveFilters =
        Object.values(draftFilters).some((val) => val.trim() !== "") ||
        Object.values(appliedFilters).some((val) => val.trim() !== "");

    const clearAll = () => {
        setDraftFilters(emptyFilters);
        setAppliedFilters(emptyFilters);
        setPageIndex(0);
    };

    const handleImportEmployees = (rows: Record<string, string>[], fileName: string) => {
        if (rows.length === 0) {
            showAlert({
                title: "Import Queued",
                description: `File "${fileName}" uploaded successfully.`,
                variant: "success",
            });
            return;
        }

        const imported: Employee[] = rows.map((row, idx) => ({
            id: `emp-import-${Date.now()}-${idx}`,
            code: row.employeecode || row.code || `EMP${300 + idx}`,
            name: row.employeename || row.name || "Imported Employee",
            email: row.email || "",
            mobile: row.mobile || "",
            designation: row.designation || "Executive",
            department: row.department || "General",
            location: row.location || "Noida",
            doj: row.doj || "01-01-2026",
            status: row.status || "Active",
            reportingManager: row.reportingmanager || "John Doe",
            gender: row.gender || "Male",
            bloodGroup: row.bloodgroup || "O+",
            employeeType: row.employeetype || "Full Time",
            workStatus: row.workstatus || "Active",
        }));

        setEmployees((prev) => {
            const next = [...imported, ...prev];
            saveStoredEmployees(next);
            return next;
        });
        setPageIndex(0);
        showAlert({
            title: "Import Successful",
            description: `${imported.length} employee record${imported.length === 1 ? "" : "s"} imported from ${fileName}.`,
            variant: "success",
        });
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center flex-wrap gap-4">
                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => navigate("/master")}
                >
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white" />
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold text-[#202C4B] dark:text-white">Employee Master</h1>
                    </div>
                </div>

                <div className="flex flex-1 justify-end gap-2 flex-wrap">
                    <Button
                        variant="outline"
                        onClick={handleOpenImport}
                        className="flex items-center gap-2"
                    >
                        <Upload className="w-4 h-4" />
                        Import
                    </Button>
                    <Button
                        variant="outline"
                        className="flex items-center gap-2"
                    >
                        Export PDF
                        <FileText className="w-4 h-4" />
                    </Button>
                    <Button
                        className="px-4 py-2 rounded-sm text-white text-sm font-medium bg-theme hover:bg-theme/90 cursor-pointer"
                        onClick={() => navigate("/employee/add")}
                    >
                        <Plus /> Add Employee
                    </Button>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                <div className="flex-1 flex flex-col gap-4 w-full">
                    <Card className="p-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700 gap-4">
                        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Status
                                </Label>
                                <Select value={draftFilters.status} onValueChange={(val) => updateDraftFilter("status", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Department
                                </Label>
                                <Select value={draftFilters.department} onValueChange={(val) => updateDraftFilter("department", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Department" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Engineering">Engineering</SelectItem>
                                        <SelectItem value="Human Resources">Human Resources</SelectItem>
                                        <SelectItem value="Analytics">Analytics</SelectItem>
                                        <SelectItem value="Design">Design</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Designation
                                </Label>
                                <Select value={draftFilters.designation} onValueChange={(val) => updateDraftFilter("designation", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Designation" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Senior Software Engineer">Senior Software Engineer</SelectItem>
                                        <SelectItem value="HR Executive">HR Executive</SelectItem>
                                        <SelectItem value="Data Analyst">Data Analyst</SelectItem>
                                        <SelectItem value="UI/UX Designer">UI/UX Designer</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Location
                                </Label>
                                <Select value={draftFilters.location} onValueChange={(val) => updateDraftFilter("location", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Location" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Noida">Noida</SelectItem>
                                        <SelectItem value="Delhi">Delhi</SelectItem>
                                        <SelectItem value="Bangalore">Bangalore</SelectItem>
                                        <SelectItem value="Pune">Pune</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Employee Type
                                </Label>
                                <Select value={draftFilters.employeeType} onValueChange={(val) => updateDraftFilter("employeeType", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Employee Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Full Time">Full Time</SelectItem>
                                        <SelectItem value="Part Time">Part Time</SelectItem>
                                        <SelectItem value="Contract">Contract</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Date of Joining
                                </Label>
                                <DatePickerInput
                                    value={draftFilters.doj}
                                    onChange={(val) => updateDraftFilter("doj", val)}
                                    placeholder="Select Date"
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Reporting Manager
                                </Label>
                                <Select value={draftFilters.reportingManager} onValueChange={(val) => updateDraftFilter("reportingManager", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Reporting Manager" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="John Doe">John Doe</SelectItem>
                                        <SelectItem value="Sarah Smith">Sarah Smith</SelectItem>
                                        <SelectItem value="Mike Johnson">Mike Johnson</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Gender
                                </Label>
                                <Select value={draftFilters.gender} onValueChange={(val) => updateDraftFilter("gender", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Male">Male</SelectItem>
                                        <SelectItem value="Female">Female</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Blood Group
                                </Label>
                                <Select value={draftFilters.bloodGroup} onValueChange={(val) => updateDraftFilter("bloodGroup", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Blood Group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="A+">A+</SelectItem>
                                        <SelectItem value="A-">A-</SelectItem>
                                        <SelectItem value="B+">B+</SelectItem>
                                        <SelectItem value="O+">O+</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
                                    Work Status
                                </Label>
                                <Select value={draftFilters.workStatus} onValueChange={(val) => updateDraftFilter("workStatus", val)}>
                                    <SelectTrigger className="w-full rounded-lg shadow-none">
                                        <SelectValue placeholder="Select Work Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="All">All</SelectItem>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <div className="relative max-w-xl w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4.5 h-4.5" />
                                <Input
                                    placeholder="Search by Employee Code, Name, Email, Mobile..."
                                    value={draftFilters.search}
                                    onChange={(e) => updateDraftFilter("search", e.target.value)}
                                    className="pl-10 pr-10 w-full"
                                />
                                {draftFilters.search && (
                                    <button
                                        type="button"
                                        onClick={() => updateDraftFilter("search", "")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    onClick={applyFilters}
                                    className="gap-2 bg-theme text-white dark:bg-theme dark:text-white cursor-pointer"
                                >
                                    Filters
                                </Button>
                                {hasActiveFilters && (
                                    <Button
                                        type="button"
                                        onClick={clearAll}
                                        variant="outline"
                                        className="h-9 px-4 gap-2 cursor-pointer hover:text-red-600 hover:border-red-300 hover:bg-red-50 dark:hover:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950/20 transition-colors"
                                    >
                                        Clear
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Card>

                    <Card className="p-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Total Employees: <span className="font-semibold text-theme">{filteredData.length}</span>
                                </div>
                                <div className="flex flex-1 items-center gap-2 justify-end">
                                    <div className="text-sm text-gray-600">Row Per Page</div>
                                    <Select onValueChange={(val) => table.setPageSize(Number(val))} defaultValue="5">
                                        <SelectTrigger className="w-20 rounded-lg shadow-none">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="5">5</SelectItem>
                                            <SelectItem value="10">10</SelectItem>
                                            <SelectItem value="20">20</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <DataTable
                                table={table}
                                isLoading={false}
                                isError={false}
                                columnCount={columns.length}
                                errorMessage="No Data Found"
                            />

                            <Pagination
                                pageIndex={pageIndex}
                                setPageIndex={setPageIndex}
                                isNextDisabled={!table.getCanNextPage()}
                            />
                        </div>
                    </Card>
                </div>
            </div>

            <ImportDialog
                open={importDialogOpen}
                onOpenChange={setImportDialogOpen}
                title="Import Employees"
                sampleFileName="employee-import-sample.xlsx"
                sampleHeaders={employeeSampleHeaders}
                sampleRows={employeeSampleRows}
                onImport={handleImportEmployees}
            />
        </div>
    );
}
