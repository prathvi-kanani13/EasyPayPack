import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Layers, Plus, Trash2, Info, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePickerInput } from "@/components/DatePickerInput";
import { useAlert } from "@/context/AlertContext";
import { Separator } from "@/components/ui/separator";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";
import {
    type SlabConfigRecord,
    type SlabRow,
    findSlabConfigById,
    initialSlabRows,
    upsertStoredSlabConfig,
} from "./slabSalaryStore";

const READONLY_CONTROL_CLASS =
    "disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent";

export default function GradeDesignationSlabSalary() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const { showAlert } = useAlert();

    const routeState = (location.state as {
        slabConfig?: SlabConfigRecord;
        grade?: string;
        designation?: string;
        status?: "Active" | "Inactive";
        effectiveDate?: string;
        mode?: "view" | "edit";
    } | null) || null;

    const isViewMode = location.pathname.startsWith("/grade-designation/slab-salary/view") || routeState?.mode === "view";
    const isEditMode = !isViewMode && (location.pathname.startsWith("/grade-designation/slab-salary/edit") || routeState?.mode === "edit");

    const sourceConfig = useMemo<SlabConfigRecord | undefined>(() => {
        if (routeState?.slabConfig) return routeState.slabConfig;
        if (id) return findSlabConfigById(id);
        if (routeState?.grade || routeState?.designation || routeState?.effectiveDate) {
            return {
                id: "",
                grade: routeState.grade || "",
                designation: routeState.designation || "",
                effectiveDate: routeState.effectiveDate || "",
                status: routeState.status || "Active",
                totalSlabs: initialSlabRows.length,
                slabs: initialSlabRows,
            };
        }
        return undefined;
    }, [id, routeState]);

    // Card 1 States (start empty in Add mode so placeholders show; populated in View/Edit mode)
    const [effectiveDate, setEffectiveDate] = useState(() => sourceConfig?.effectiveDate ?? "");
    const [grade, setGrade] = useState(() => sourceConfig?.grade ?? "");
    const [designation, setDesignation] = useState(() => sourceConfig?.designation ?? "");
    const [status, setStatus] = useState<"Active" | "Inactive" | "">(() => sourceConfig?.status ?? "");

    // Card 2 States (start empty in Add mode; populated in View/Edit mode)
    const [slabs, setSlabs] = useState<SlabRow[]>(() =>
        sourceConfig ? (sourceConfig.slabs ?? initialSlabRows) : []
    );

    const updateSlabCell = useCallback(
        (rowId: string, field: keyof SlabRow, value: string | number | boolean) => {
            setSlabs((prev) =>
                prev.map((row) => (row.id === rowId ? { ...row, [field]: value } : row))
            );
        },
        []
    );

    const handleAddRow = () => {
        const nextYear = slabs.length;
        const newRow: SlabRow = {
            id: `s-${Date.now()}`,
            year: String(nextYear),
            increment: "",
            basicSalary: "",
            basicSalaryAfterIncrement: "",
            efficiencyBar: false,
            stagnationCounter: "",
        };
        setSlabs((prev) => [...prev, newRow]);
    };

    const handleDeleteRow = useCallback(
        (rowId: string, year: number | string) => {
            if (isViewMode) return;
            if (year === 0 || year === "0") {
                showAlert({
                    title: "Warning",
                    description: "Cannot delete the starting row (Year 0).",
                    variant: "warning",
                });
                return;
            }

            showAlert({
                title: "Confirm Delete",
                description: "Are you sure you want to delete slab row?",
                variant: "danger",
                confirmation: true,
                buttonText: "Delete",
            }).then((result) => {
                if (result.isConfirmed) {
                    setSlabs((prev) => {
                        const filtered = prev.filter((row) => row.id !== rowId);
                        return filtered.map((row, idx) => ({
                            ...row,
                            year: idx,
                        }));
                    });
                    showAlert({
                        title: "Success",
                        description: "Slab row deleted successfully.",
                        variant: "success",
                    });
                }
            });
        },
        [isViewMode, showAlert]
    );

    const columns = useMemo<ColumnDef<SlabRow>[]>(
        () => [
            {
                id: "srNo",
                header: () => <div className="text-left w-12 text-slate-500 font-bold uppercase tracking-wider text-xs">Sr. No.</div>,
                cell: ({ row }) => (
                    <span className="font-bold text-red-500 pl-2">
                        {`${row.index + 1}.`}
                    </span>
                ),
            },
            {
                accessorKey: "year",
                header: () => <div className="text-center w-32 text-slate-500 font-bold uppercase tracking-wider text-xs">Increment After (Year) <span className="text-red-500">*</span></div>,
                cell: ({ row }) => (
                    <Input
                        type="text"
                        value={row.original.year}
                        placeholder="0"
                        disabled={isViewMode}
                        onChange={(e) => updateSlabCell(row.original.id, "year", e.target.value)}
                        className={`h-8 text-center text-xs border-slate-200 dark:border-gray-800 focus-visible:ring-theme w-32 mx-auto rounded-md bg-white text-slate-800 dark:bg-background dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            },
            {
                accessorKey: "increment",
                header: () => <div className="text-center w-32 text-slate-500 font-bold uppercase tracking-wider text-xs">Amount of Increment <span className="text-red-500">*</span></div>,
                cell: ({ row }) => (
                    <Input
                        type="text"
                        value={row.original.increment}
                        placeholder="0.00"
                        disabled={isViewMode}
                        onChange={(e) => updateSlabCell(row.original.id, "increment", e.target.value)}
                        className={`h-8 text-right text-xs border-slate-200 dark:border-gray-800 focus-visible:ring-theme w-32 mx-auto rounded-md font-medium bg-white text-slate-800 dark:bg-background dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            },
            {
                accessorKey: "basicSalary",
                header: () => <div className="text-center w-32 text-slate-500 font-bold uppercase tracking-wider text-xs">Basic Salary <span className="text-red-500">*</span></div>,
                cell: ({ row }) => (
                    <Input
                        type="text"
                        value={row.original.basicSalary}
                        placeholder="0.00"
                        disabled={isViewMode}
                        onChange={(e) => updateSlabCell(row.original.id, "basicSalary", e.target.value)}
                        className={`h-8 text-right text-xs border-slate-200 dark:border-gray-800 focus-visible:ring-theme w-32 mx-auto rounded-md font-semibold bg-white text-slate-800 dark:bg-background dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            },
            {
                accessorKey: "basicSalaryAfterIncrement",
                header: () => <div className="text-center w-32 text-slate-500 font-bold uppercase tracking-wider text-xs">Basic Salary After Increment <span className="text-red-500">*</span></div>,
                cell: ({ row }) => (
                    <Input
                        type="text"
                        value={row.original.basicSalaryAfterIncrement}
                        placeholder="0.00"
                        disabled={isViewMode}
                        onChange={(e) => updateSlabCell(row.original.id, "basicSalaryAfterIncrement", e.target.value)}
                        className={`h-8 text-right text-xs border-slate-200 dark:border-gray-800 focus-visible:ring-theme w-32 mx-auto rounded-md font-semibold bg-white text-slate-800 dark:bg-background dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            },
            {
                accessorKey: "efficiencyBar",
                header: () => <div className="text-center w-24 text-slate-500 font-bold uppercase tracking-wider text-xs">Efficiency Bar</div>,
                cell: ({ row }) => (
                    <div className="flex items-center justify-start pl-8">
                        <Checkbox
                            checked={row.original.efficiencyBar}
                            disabled={isViewMode}
                            onCheckedChange={(checked) => updateSlabCell(row.original.id, "efficiencyBar", !!checked)}
                            className="border-slate-300 dark:border-gray-700 h-4 w-4"
                        />
                    </div>
                ),
            },
            {
                accessorKey: "stagnationCounter",
                header: () => <div className="text-center w-32 text-slate-500 font-bold uppercase tracking-wider text-xs">Stagnation Counter</div>,
                cell: ({ row }) => (
                    <Input
                        type="text"
                        value={row.original.stagnationCounter}
                        placeholder="0"
                        disabled={isViewMode}
                        onChange={(e) => updateSlabCell(row.original.id, "stagnationCounter", e.target.value)}
                        className={`h-8 text-center text-xs border-slate-200 dark:border-gray-800 focus-visible:ring-theme w-32 mx-auto rounded-md bg-white text-slate-800 dark:bg-background dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            },
            {
                id: "actions",
                header: "Actions",
                cell: ({ row }) => (
                    <div className="flex items-center gap-2 font-sans">
                        <Button
                            size="icon"
                            variant="ghost"
                            disabled={isViewMode}
                            onClick={() => showAlert({ title: "Edit Info", description: "You can directly edit fields inside the table cells.", variant: "info" })}
                            className="h-8 w-8 text-slate-500 hover:text-theme hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer disabled:opacity-40"
                            title="Slab Info"
                        >
                            <Layers className="w-4 h-4" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            disabled={isViewMode}
                            onClick={() => handleDeleteRow(row.original.id, row.original.year)}
                            className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer disabled:opacity-40"
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                ),
            },
        ],
        [handleDeleteRow, isViewMode, showAlert, updateSlabCell]
    );

    // eslint-disable-next-line react-hooks/incompatible-library
    const tableInstance = useReactTable({
        data: slabs,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const pageTitle = isViewMode
        ? "View Grade / Designation Slab Salary"
        : isEditMode
            ? "Edit Grade / Designation Slab Salary"
            : "Add Grade / Designation Slab Salary";

    const handleSave = () => {
        if (isViewMode) return;

        if (!effectiveDate || !grade || !designation.trim() || !status) {
            showAlert({
                title: "Validation",
                description: "Please fill Effective Date, Grade, Designation, and Status.",
                variant: "warning",
            });
            return;
        }

        const record: SlabConfigRecord = {
            id: sourceConfig?.id || `slab-${Date.now()}`,
            grade,
            designation: designation.trim(),
            effectiveDate,
            status,
            totalSlabs: slabs.length,
            slabs,
        };

        upsertStoredSlabConfig(record);
        showAlert({
            title: isEditMode ? "Updated" : "Saved",
            description: isEditMode
                ? "Slab configuration updated successfully."
                : "Slab configuration saved successfully.",
            variant: "success",
        });
        navigate("/grade-designation/slab-list");
    };

    return (
        <div className="flex flex-col gap-4">
            {/* 1. Header Area */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/grade-designation/slab-list")}>
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white" />

                    <div className="flex flex-col">
                        <h1 className="text-xl md:text-2xl font-bold text-[#202C4B] dark:text-white flex items-center gap-2">
                            {pageTitle}
                        </h1>
                    </div>
                </div>

                {/* Top Action buttons */}
                <div className="flex flex-1 justify-end gap-2 ml-2">
                    {isViewMode ? (
                        <Button
                            variant="outline"
                            onClick={() => navigate("/grade-designation/slab-list")}
                            className="h-10 text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        >
                            Back
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => navigate("/grade-designation/slab-list")}
                                className="h-10 text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSave}
                                className="h-10 text-xs font-bold bg-theme hover:bg-theme/90 text-white"
                            >
                                {isEditMode ? "Update" : "Save"}
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* 2. Retrieval / Information Card */}
            <Card className="bg-white dark:bg-background border border-gray-200 dark:border-gray-800 shadow-sm rounded-sm p-4 flex flex-col gap-4">
                <h3 className="text-sm font-bold text-theme">Slab Information</h3>

                <Separator variant="light" />

                <div className="flex flex-wrap items-end gap-4">
                    {/* Effective Date */}
                    <div className="flex flex-col gap-1.5 flex-1 min-w-[160px]">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Effective Date <span className="text-red-500">*</span>
                        </label>
                        <DatePickerInput
                            value={effectiveDate}
                            onChange={setEffectiveDate}
                            placeholder="Select Effective Date"
                            disabled={isViewMode}
                            className={`h-9 w-full ${READONLY_CONTROL_CLASS}`}
                        />
                    </div>

                    {/* Grade */}
                    <div className="flex flex-col gap-1.5 flex-1 min-w-[150px]">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Grade <span className="text-red-500">*</span>
                        </label>
                        <Select value={grade} onValueChange={setGrade} disabled={isViewMode}>
                            <SelectTrigger className={`h-9 w-full text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}>
                                <SelectValue placeholder="Select Grade" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Officer" className="cursor-pointer">Officer</SelectItem>
                                <SelectItem value="Manager" className="cursor-pointer">Manager</SelectItem>
                                <SelectItem value="Executive" className="cursor-pointer">Executive</SelectItem>
                                <SelectItem value="Staff" className="cursor-pointer">Staff</SelectItem>
                                <SelectItem value="Trainee" className="cursor-pointer">Trainee</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Designation */}
                    <div className="flex flex-col gap-1.5 flex-1 min-w-[180px]">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Designation <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={designation}
                            onChange={(e) => setDesignation(e.target.value)}
                            placeholder="Enter Designation"
                            disabled={isViewMode}
                            className={`h-9 text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}
                        />
                    </div>

                    {/* Status */}
                    <div className="flex flex-col gap-1.5 flex-1 min-w-[140px]">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Status <span className="text-red-500">*</span>
                        </label>
                        <Select
                            value={status}
                            onValueChange={(val) => setStatus(val as "Active" | "Inactive")}
                            disabled={isViewMode}
                        >
                            <SelectTrigger className={`h-9 w-full text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}>
                                <SelectValue placeholder="Select Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Active" className="cursor-pointer">Active</SelectItem>
                                <SelectItem value="Inactive" className="cursor-pointer">Inactive</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Info alert banner showing currently applied filters */}
                <div className="w-fit flex items-center gap-2 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-950 px-4 py-2.5 rounded-sm text-xs text-blue-700 dark:text-blue-400 mt-2 font-medium">
                    <Info className="w-4 h-4 shrink-0 text-blue-500" />
                    <span>
                        Effective Date : <strong className="font-semibold text-blue-800 dark:text-blue-300">{effectiveDate || "-"}</strong> , Grade : <strong className="font-semibold text-blue-800 dark:text-blue-300">{grade || "-"}</strong> , Designation : <strong className="font-semibold text-blue-800 dark:text-blue-300">{designation || "-"}</strong> , Status : <strong className="font-semibold text-blue-800 dark:text-blue-300">{status || "-"}</strong>
                    </span>
                </div>
            </Card>

            {/* 3. Slab Details */}
            <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
                <div className="lg:col-span-1 flex flex-col gap-4">
                    <Card className="bg-white dark:bg-background border border-gray-200 dark:border-gray-800 shadow-sm rounded-sm p-4 overflow-hidden flex flex-col gap-4">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                            <h3 className="text-sm font-bold text-theme">Slab Structure Details</h3>

                            {!isViewMode && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleAddRow}
                                    className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
                                >
                                    <Plus className="h-4 w-4 stroke-[3px]" />
                                    Add Row
                                </Button>
                            )}
                        </div>

                        <DataTable
                            table={tableInstance}
                            isLoading={false}
                            columnCount={columns.length}
                            showHeader={true}
                            errorMessage="No slab rows added."
                        />

                        {/* Footer details of Slab table */}
                        <div className="flex items-center justify-end border-t dark:border-gray-800 pt-4 flex-wrap gap-3">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Total Slabs : {slabs.length}
                            </span>
                        </div>

                        {/* Table bottom Note */}
                        <div className="flex items-center gap-2 bg-blue-50/30 dark:bg-blue-950/10 border border-blue-100/50 dark:border-blue-950/30 px-3 py-2 rounded-lg text-[11px] text-blue-600 dark:text-blue-400 mt-2 font-medium">
                            <Info className="w-3.5 h-3.5 text-blue-500" />
                            <span>Note: Slab order is based on "Increment After Jan. Date (Year)" in ascending order.</span>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
