import { useCallback, useEffect, useMemo, useState } from "react";
import { Users, X } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable } from "@/components/DataTable";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { type VpfEmployeeConfig } from "./pfStore";

interface VpfEmployeesDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    employees: VpfEmployeeConfig[];
    onSave: (employees: VpfEmployeeConfig[]) => void;
    readOnly?: boolean;
}

interface VpfFilterState {
    search: string;
    branch: string;
    department: string;
    designation: string;
}

const emptyVpfFilters: VpfFilterState = {
    search: "",
    branch: "",
    department: "",
    designation: "",
};

export function VpfEmployeesDialog({
    open,
    onOpenChange,
    employees,
    onSave,
    readOnly = false,
}: VpfEmployeesDialogProps) {
    const [draftEmployees, setDraftEmployees] = useState<VpfEmployeeConfig[]>(employees);
    const [draftFilters, setDraftFilters] = useState<VpfFilterState>(emptyVpfFilters);
    const [appliedFilters, setAppliedFilters] = useState<VpfFilterState>(emptyVpfFilters);

    useEffect(() => {
        if (open) {
            setDraftEmployees(employees);
            setDraftFilters(emptyVpfFilters);
            setAppliedFilters(emptyVpfFilters);
        }
    }, [open, employees]);

    const branches = useMemo(() => Array.from(new Set(draftEmployees.map((e) => e.branch))), [draftEmployees]);
    const departments = useMemo(() => Array.from(new Set(draftEmployees.map((e) => e.department))), [draftEmployees]);
    const designations = useMemo(() => Array.from(new Set(draftEmployees.map((e) => e.designation))), [draftEmployees]);

    const filteredEmployees = useMemo(() => {
        return draftEmployees.filter((item) => {
            const term = appliedFilters.search.trim().toLowerCase();
            if (
                term &&
                !item.empId.toLowerCase().includes(term) &&
                !item.employeeName.toLowerCase().includes(term)
            ) {
                return false;
            }
            if (appliedFilters.branch && appliedFilters.branch !== "all" && item.branch !== appliedFilters.branch) {
                return false;
            }
            if (appliedFilters.department && appliedFilters.department !== "all" && item.department !== appliedFilters.department) {
                return false;
            }
            if (appliedFilters.designation && appliedFilters.designation !== "all" && item.designation !== appliedFilters.designation) {
                return false;
            }
            return true;
        });
    }, [draftEmployees, appliedFilters]);

    const updateEmployee = useCallback(
        <K extends keyof VpfEmployeeConfig>(empId: string, field: K, value: VpfEmployeeConfig[K]) => {
            setDraftEmployees((prev) =>
                prev.map((row) => (row.empId === empId ? { ...row, [field]: value } : row))
            );
        },
        []
    );

    const allFilteredSelected =
        filteredEmployees.length > 0 && filteredEmployees.every((row) => row.selected);

    const toggleAllFiltered = useCallback(
        (checked: boolean) => {
            const visibleIds = new Set(filteredEmployees.map((r) => r.empId));
            setDraftEmployees((prev) =>
                prev.map((row) => (visibleIds.has(row.empId) ? { ...row, selected: checked } : row))
            );
        },
        [filteredEmployees]
    );

    const columns = useMemo<ColumnDef<VpfEmployeeConfig>[]>(
        () => [
            {
                id: "select",
                header: () => (
                    <Checkbox
                        checked={allFilteredSelected}
                        disabled={readOnly}
                        onCheckedChange={(checked) => toggleAllFiltered(Boolean(checked))}
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        checked={row.original.selected}
                        disabled={readOnly}
                        onCheckedChange={(checked) =>
                            updateEmployee(row.original.empId, "selected", Boolean(checked))
                        }
                    />
                ),
            },
            {
                accessorKey: "empId",
                header: "Emp ID",
            },
            {
                accessorKey: "employeeName",
                header: "Employee Name",
            },
            {
                accessorKey: "active",
                header: "Active",
                cell: ({ row }) => (
                    <Checkbox
                        checked={row.original.active}
                        disabled={readOnly}
                        onCheckedChange={(checked) =>
                            updateEmployee(row.original.empId, "active", Boolean(checked))
                        }
                    />
                ),
            },
            {
                accessorKey: "calculateOn",
                header: "Calculate On",
                cell: ({ row }) => (
                    <Input
                        value={row.original.calculateOn}
                        disabled={readOnly}
                        onChange={(e) =>
                            updateEmployee(row.original.empId, "calculateOn", e.target.value)
                        }
                        className="h-8 text-xs min-w-[100px]"
                    />
                ),
            },
            {
                accessorKey: "formula",
                header: "Formula",
                cell: ({ row }) => (
                    <Input
                        value={row.original.formula}
                        disabled={readOnly}
                        onChange={(e) =>
                            updateEmployee(row.original.empId, "formula", e.target.value)
                        }
                        className="h-8 text-xs min-w-[120px]"
                    />
                ),
            },
        ],
        [allFilteredSelected, readOnly, toggleAllFiltered, updateEmployee]
    );

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: filteredEmployees,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const hasActiveFilters =
        Object.values(draftFilters).some((v) => v.trim() !== "") ||
        Object.values(appliedFilters).some((v) => v.trim() !== "");

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-4xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="border-b border-gray-100 dark:border-zinc-800 pb-3">
                    <DialogTitle className="flex items-center gap-2 text-lg font-bold text-[#202C4B] dark:text-white">
                        <Users className="w-5 h-5 text-theme" />
                        Select Employees for VPF
                    </DialogTitle>
                </DialogHeader>

                {/* Filters Bar */}
                <div className="flex flex-wrap items-center gap-2 py-2">
                    <div className="relative flex-1 min-w-[200px]">
                        <Input
                            placeholder="Search by Employee ID or Name"
                            value={draftFilters.search}
                            onChange={(e) =>
                                setDraftFilters((prev) => ({ ...prev, search: e.target.value }))
                            }
                            className="h-9 text-xs pr-8"
                        />
                        {draftFilters.search && (
                            <button
                                type="button"
                                onClick={() =>
                                    setDraftFilters((prev) => ({ ...prev, search: "" }))
                                }
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer transition-colors"
                            >
                                <X size={15} />
                            </button>
                        )}
                    </div>

                    <Select
                        value={draftFilters.branch}
                        onValueChange={(val) =>
                            setDraftFilters((prev) => ({ ...prev, branch: val }))
                        }
                    >
                        <SelectTrigger size="default" className="w-36 h-9 rounded-lg shadow-none text-xs">
                            <SelectValue placeholder="All Branches" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Branches</SelectItem>
                            {branches.map((b) => (
                                <SelectItem key={b} value={b}>{b}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={draftFilters.department}
                        onValueChange={(val) =>
                            setDraftFilters((prev) => ({ ...prev, department: val }))
                        }
                    >
                        <SelectTrigger size="default" className="w-36 h-9 rounded-lg shadow-none text-xs">
                            <SelectValue placeholder="All Departments" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Departments</SelectItem>
                            {departments.map((d) => (
                                <SelectItem key={d} value={d}>{d}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select
                        value={draftFilters.designation}
                        onValueChange={(val) =>
                            setDraftFilters((prev) => ({ ...prev, designation: val }))
                        }
                    >
                        <SelectTrigger size="default" className="w-40 h-9 rounded-lg shadow-none text-xs">
                            <SelectValue placeholder="All Designations" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Designations</SelectItem>
                            {designations.map((dg) => (
                                <SelectItem key={dg} value={dg}>{dg}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Button
                        type="button"
                        onClick={() => setAppliedFilters(draftFilters)}
                        className="h-9 px-3 bg-theme hover:bg-theme/90 text-white text-xs font-semibold cursor-pointer"
                    >
                        Filters
                    </Button>

                    {hasActiveFilters && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setDraftFilters(emptyVpfFilters);
                                setAppliedFilters(emptyVpfFilters);
                            }}
                            className="h-9 px-3 text-xs font-semibold cursor-pointer hover:text-red-600 hover:border-red-300 hover:bg-red-50 dark:hover:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950/20 transition-colors"
                        >
                            Clear
                        </Button>
                    )}
                </div>

                {/* Employee Table */}
                <div className="flex-1 overflow-y-auto border border-gray-200 dark:border-zinc-800 rounded-xl">
                    <DataTable
                        table={table}
                        isLoading={false}
                        isError={false}
                        columnCount={columns.length}
                        errorMessage="No matching employees found."
                        className="w-full"
                    />
                </div>

                <DialogFooter className="justify-end gap-2 pt-3 border-t border-gray-100 dark:border-zinc-800">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="text-xs font-semibold cursor-pointer"
                    >
                        Cancel
                    </Button>
                    {!readOnly && (
                        <Button
                            type="button"
                            onClick={() => {
                                onSave(draftEmployees);
                                onOpenChange(false);
                            }}
                            className="bg-theme hover:bg-theme/90 text-white text-xs font-semibold cursor-pointer"
                        >
                            Ok
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
