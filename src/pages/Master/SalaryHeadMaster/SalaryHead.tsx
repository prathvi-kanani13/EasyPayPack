import { useMemo, useCallback, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable } from "@/components/DataTable";
import { createColumnHelper, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useAlert } from "@/context/AlertContext";
import {
    type SalaryHeadCategory,
    type SalaryHeadRecord,
    findSalaryHeadById,
    upsertStoredSalaryHead,
} from "./salaryHeadStore";

interface MappingRow {
    id: number;
    bank: string;
    branch: string;
    type: string;
    code: string;
    code1: string;
    code2: string;
}

const READONLY_CONTROL_CLASS =
    "disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent";

const columnHelper = createColumnHelper<MappingRow>();

export default function SalaryHead() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const { showAlert } = useAlert();

    const routeState = (location.state as { salaryHead?: SalaryHeadRecord; mode?: "view" | "edit" } | null) || null;
    const isViewMode = location.pathname.startsWith("/salary-head/view") || routeState?.mode === "view";
    const isEditMode = !isViewMode && (location.pathname.startsWith("/salary-head/edit") || routeState?.mode === "edit");

    const sourceHead = routeState?.salaryHead ?? (id ? findSalaryHeadById(id) : undefined);

    // Card 1 States
    const [shortName, setShortName] = useState(() => sourceHead?.shortName ?? "");
    const [description, setDescription] = useState(() => sourceHead?.name ?? "");
    const [active, setActive] = useState(() => (sourceHead ? sourceHead.status === "Active" : true));
    const [financialAccCode, setFinancialAccCode] = useState(() => sourceHead?.code ?? "");
    const [roundingBaseAmount, setRoundingBaseAmount] = useState("");
    const [crDr, setCrDr] = useState(() =>
        sourceHead ? (sourceHead.category === "Deductions" ? "Debit" : "Credit") : ""
    );
    const [displayOrder, setDisplayOrder] = useState(() =>
        sourceHead ? String(sourceHead.displayOrder) : ""
    );
    const [groupOn, setGroupOn] = useState(() => sourceHead?.group ?? "");

    // Card 2 States
    const [earningDeduction, setEarningDeduction] = useState(() =>
        sourceHead?.category === "Deductions" ? "Deduction" : "Earning"
    );
    const [otherIntegration, setOtherIntegration] = useState(true);
    const [roundOff, setRoundOff] = useState(true);
    const [considerItax, setConsiderItax] = useState(false);
    const [loanHead, setLoanHead] = useState(false);
    const [componentCalculation, setComponentCalculation] = useState(false);
    const [statutoryDeduction, setStatutoryDeduction] = useState(() =>
        sourceHead ? sourceHead.category === "Statutory" : false
    );
    const [ctcHead, setCtcHead] = useState(false);
    const [displayInPayslip, setDisplayInPayslip] = useState(() =>
        sourceHead ? sourceHead.displayInPayslip : true
    );

    // Card 3 States (start empty in Add mode; populate defaults in View/Edit mode)
    const [rows, setRows] = useState<MappingRow[]>(() =>
        sourceHead
            ? [
                { id: 1, bank: "801", branch: "1001", type: "GL", code: "000111", code1: "801", code2: "1001" },
                { id: 2, bank: "801", branch: "1002", type: "GL", code: "000111", code1: "801", code2: "1002" },
                { id: 3, bank: "801", branch: "1003", type: "GL", code: "000111", code1: "801", code2: "1003" },
                { id: 4, bank: "801", branch: "9999", type: "GL", code: "000111", code1: "801", code2: "9999" },
            ]
            : []
    );

    const addRow = useCallback(() => {
        setRows((prev) => [
            ...prev,
            {
                id: Date.now(),
                bank: "",
                branch: "",
                type: "GL",
                code: "",
                code1: "",
                code2: "",
            },
        ]);
    }, []);

    const updateRow = useCallback((rowId: number, key: keyof MappingRow, value: string) => {
        setRows((prev) => prev.map((row) => (row.id === rowId ? { ...row, [key]: value } : row)));
    }, []);

    const deleteRow = useCallback((rowId: number) => {
        setRows((prev) => prev.filter((row) => row.id !== rowId));
    }, []);

    const handlePopulate = () => {
        setRows([
            { id: Date.now() + 1, bank: "801", branch: "1001", type: "GL", code: "000111", code1: "801", code2: "1001" },
            { id: Date.now() + 2, bank: "801", branch: "1002", type: "GL", code: "000111", code1: "801", code2: "1002" },
            { id: Date.now() + 3, bank: "801", branch: "1003", type: "GL", code: "000111", code1: "801", code2: "1003" },
            { id: Date.now() + 4, bank: "801", branch: "9999", type: "GL", code: "000111", code1: "801", code2: "9999" },
        ]);
    };

    const payrollTypeOptions = [
        { id: "earning", value: "Earning", label: "Earning" },
        { id: "deduction", value: "Deduction", label: "Deduction" },
    ];

    const groupOptions = useMemo(() => {
        const base = ["Basic Components", "Allowance", "Statutory", "be esic", "pf", "pt"];
        if (groupOn && !base.includes(groupOn)) {
            return [groupOn, ...base];
        }
        return base;
    }, [groupOn]);

    const payrollCheckboxItems = [
        { id: "otherIntegration", label: "Other Integration", checked: otherIntegration, setChecked: setOtherIntegration },
        { id: "roundOff", label: "Round Off", checked: roundOff, setChecked: setRoundOff, required: true },
        { id: "considerItax", label: "Consider ITAX", checked: considerItax, setChecked: setConsiderItax },
        { id: "loanHead", label: "Loan Head", checked: loanHead, setChecked: setLoanHead },
        { id: "componentCalculation", label: "Component Calculation", checked: componentCalculation, setChecked: setComponentCalculation },
        { id: "statutoryDeduction", label: "Statutory Deduction", checked: statutoryDeduction, setChecked: setStatutoryDeduction },
        { id: "ctcHead", label: "CTC Head", checked: ctcHead, setChecked: setCtcHead },
        { id: "displayInPayslip", label: "Display In Payslip", checked: displayInPayslip, setChecked: setDisplayInPayslip },
    ];

    const columns = useMemo<ColumnDef<MappingRow, string>[]>(
        () => [
            columnHelper.display({
                id: "index",
                header: "#",
                cell: (info) => (
                    <span className="font-bold text-red-500">{info.row.index + 1}.</span>
                ),
            }),
            columnHelper.accessor("bank", {
                header: "Bank",
                cell: (info) => (
                    <Input
                        value={String(info.getValue())}
                        onChange={(e) => updateRow(info.row.original.id, "bank", e.target.value)}
                        placeholder="Bank"
                        disabled={isViewMode}
                        className={`h-9 text-xs border-slate-200 dark:border-slate-800 bg-transparent dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            }),
            columnHelper.accessor("branch", {
                header: "Branch",
                cell: (info) => (
                    <Input
                        value={String(info.getValue())}
                        onChange={(e) => updateRow(info.row.original.id, "branch", e.target.value)}
                        placeholder="Branch"
                        disabled={isViewMode}
                        className={`h-9 text-xs border-slate-200 dark:border-slate-800 bg-transparent dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            }),
            columnHelper.accessor("type", {
                header: "Type",
                cell: (info) => (
                    <Select
                        value={String(info.getValue())}
                        onValueChange={(val) => updateRow(info.row.original.id, "type", val)}
                        disabled={isViewMode}
                    >
                        <SelectTrigger className={`h-9 text-xs border-slate-200 dark:border-slate-800 bg-transparent dark:text-white ${READONLY_CONTROL_CLASS}`}>
                            <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="GL" className="cursor-pointer">GL</SelectItem>
                            <SelectItem value="SL" className="cursor-pointer">SL</SelectItem>
                        </SelectContent>
                    </Select>
                ),
            }),
            columnHelper.accessor("code", {
                header: "Code",
                cell: (info) => (
                    <Input
                        value={String(info.getValue())}
                        onChange={(e) => updateRow(info.row.original.id, "code", e.target.value)}
                        placeholder="Code"
                        disabled={isViewMode}
                        className={`h-9 text-xs border-slate-200 dark:border-slate-800 bg-transparent dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                ),
            }),
            columnHelper.display({
                id: "mappingCodes",
                header: "Mapping Codes",
                cell: (info) => (
                    <div className="flex gap-2">
                        <Input
                            value={info.row.original.code1}
                            onChange={(e) => updateRow(info.row.original.id, "code1", e.target.value)}
                            placeholder="Code 1"
                            disabled={isViewMode}
                            className={`h-9 text-xs border-slate-200 dark:border-slate-800 bg-transparent dark:text-white w-1/2 ${READONLY_CONTROL_CLASS}`}
                        />
                        <Input
                            value={info.row.original.code2}
                            onChange={(e) => updateRow(info.row.original.id, "code2", e.target.value)}
                            placeholder="Code 2"
                            disabled={isViewMode}
                            className={`h-9 text-xs border-slate-200 dark:border-slate-800 bg-transparent dark:text-white w-1/2 ${READONLY_CONTROL_CLASS}`}
                        />
                    </div>
                ),
            }),
            columnHelper.display({
                id: "actions",
                header: "Actions",
                cell: (info) => (
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={isViewMode}
                        className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer disabled:opacity-40"
                        onClick={() => deleteRow(info.row.original.id)}
                        title="Delete"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                ),
            }),
        ],
        [deleteRow, isViewMode, updateRow]
    );

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: rows,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const pageTitle = isViewMode
        ? "View Salary Head"
        : isEditMode
            ? "Edit Salary Head"
            : "Add Salary Head";

    const handleSave = () => {
        if (isViewMode) return;
        const resolvedCategory: SalaryHeadCategory = statutoryDeduction
            ? "Statutory"
            : earningDeduction === "Deduction"
                ? "Deductions"
                : "Earnings";

        const record: SalaryHeadRecord = {
            id: sourceHead?.id || `sh-${Date.now()}`,
            name: description.trim() || shortName.trim() || "New Salary Head",
            code: (financialAccCode || shortName || "NEW").trim().toUpperCase(),
            shortName: (shortName || financialAccCode || "NEW").trim().toUpperCase(),
            category: resolvedCategory,
            displayOrder: Number(displayOrder) || sourceHead?.displayOrder || 1,
            status: active ? "Active" : "Inactive",
            description: sourceHead?.description || description.trim() || "Salary head configuration.",
            group: groupOn || sourceHead?.group || "Allowance",
            displayInPayslip,
            displayInSalaryRegister: sourceHead?.displayInSalaryRegister ?? true,
            lastModified: "16 Dec 2026",
        };

        upsertStoredSalaryHead(record);
        showAlert({
            title: isEditMode ? "Updated" : "Saved",
            description: isEditMode
                ? "Salary Head updated successfully."
                : "Salary Head saved successfully.",
            variant: "success",
        });
        navigate("/salary-head/master");
    };

    return (
        <div className="flex flex-col gap-6">
            {/* Header section */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => navigate("/salary-head/master")}
                >
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white mt-0.5" />
                    <div className="flex flex-col">
                        <h1 className="text-xl font-bold text-[#202C4B] dark:text-white leading-tight">
                            {pageTitle}
                        </h1>
                    </div>
                </div>

                {/* Top Action buttons */}
                <div className="flex flex-1 justify-end gap-2 ml-2">
                    {isViewMode ? (
                        <Button
                            variant="outline"
                            onClick={() => navigate("/salary-head/master")}
                            className="h-10 text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        >
                            Back
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => navigate("/salary-head/master")}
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

            {/* Form Containers: Stacked line by line */}
            <div className="flex flex-col gap-6">
                {/* Card 1: Basic Information */}
                <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                    <CardContent className="p-4 space-y-6">
                        <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                            1. Basic Information
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-x-6 gap-y-4">
                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    Short Name<span className="text-red-500 ml-0.5">*</span>
                                </Label>
                                <Input
                                    value={shortName}
                                    onChange={(e) => setShortName(e.target.value)}
                                    disabled={isViewMode}
                                    className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                    placeholder="Enter short name"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    Description<span className="text-red-500 ml-0.5">*</span>
                                </Label>
                                <Input
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    disabled={isViewMode}
                                    className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                    placeholder="Enter description"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    Financial Acc. Code
                                </Label>
                                <Input
                                    value={financialAccCode}
                                    onChange={(e) => setFinancialAccCode(e.target.value)}
                                    disabled={isViewMode}
                                    className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                    placeholder="Enter account code"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    Rounding Base Amount
                                </Label>
                                <Input
                                    value={roundingBaseAmount}
                                    onChange={(e) => setRoundingBaseAmount(e.target.value)}
                                    disabled={isViewMode}
                                    className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white text-right font-mono ${READONLY_CONTROL_CLASS}`}
                                    placeholder="0.00"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    Cr./Dr.<span className="text-red-500 ml-0.5">*</span>
                                </Label>
                                <Select value={crDr} onValueChange={setCrDr} disabled={isViewMode}>
                                    <SelectTrigger className={`w-full ${READONLY_CONTROL_CLASS}`} size="lg">
                                        <SelectValue placeholder="Select Cr./Dr." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Credit" className="cursor-pointer">Credit</SelectItem>
                                        <SelectItem value="Debit" className="cursor-pointer">Debit</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    Display Order
                                </Label>
                                <Input
                                    type="number"
                                    value={displayOrder}
                                    onChange={(e) => setDisplayOrder(e.target.value)}
                                    disabled={isViewMode}
                                    placeholder="0"
                                    className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    Group On<span className="text-red-500 ml-0.5">*</span>
                                </Label>
                                <Select value={groupOn} onValueChange={setGroupOn} disabled={isViewMode}>
                                    <SelectTrigger className={`w-full ${READONLY_CONTROL_CLASS}`} size="lg">
                                        <SelectValue placeholder="Select Group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {groupOptions.map((opt) => (
                                            <SelectItem key={opt} value={opt} className="cursor-pointer">
                                                {opt}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex items-center gap-2 md:pt-7">
                                <Checkbox
                                    id="active"
                                    checked={active}
                                    onCheckedChange={(checked) => setActive(!!checked)}
                                    disabled={isViewMode}
                                />
                                <Label htmlFor="active" className="text-sm font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                                    Active
                                </Label>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Card 2: Payroll Configuration */}
                <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                    <CardContent className="p-4 space-y-6">
                        <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                            2. Payroll Configuration
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300 block mb-2">
                                    Earning/Deduction<span className="text-red-500 ml-0.5">*</span>
                                </Label>
                                <RadioGroup
                                    value={earningDeduction}
                                    onValueChange={setEarningDeduction}
                                    disabled={isViewMode}
                                    className="flex gap-4"
                                >
                                    {payrollTypeOptions.map((option) => (
                                        <div key={option.id} className="flex items-center gap-2 cursor-pointer">
                                            <RadioGroupItem value={option.value} id={option.id} disabled={isViewMode} />
                                            <Label htmlFor={option.id} className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                                                {option.label}
                                            </Label>
                                        </div>
                                    ))}
                                </RadioGroup>
                            </div>

                            {payrollCheckboxItems.map((item) => (
                                <div
                                    key={item.id}
                                    className={`flex items-center gap-2.5 ${item.id === "otherIntegration" || item.id === "roundOff" ? "md:pt-6" : ""}`}
                                >
                                    <Checkbox
                                        id={item.id}
                                        checked={item.checked}
                                        onCheckedChange={(checked) => item.setChecked(!!checked)}
                                        disabled={isViewMode}
                                    />
                                    <Label htmlFor={item.id} className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                                        {item.label}{item.required ? <span className="text-red-500 ml-0.5">*</span> : null}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Card 3: Branch / Accounts (Bank) Mapping */}
                <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                    <CardContent className="p-4 space-y-6">
                        <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                            3. Branch / Accounts (Bank) Mapping
                        </h3>

                        <div className="space-y-4">
                            {!isViewMode && (
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handlePopulate}
                                        className="text-xs font-bold border-theme text-theme hover:bg-theme/5 h-9 cursor-pointer"
                                    >
                                        Populate Branch/Accounts (Bank)
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={addRow}
                                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
                                    >
                                        <Plus className="h-4 w-4 stroke-[3px]" /> Add Row
                                    </Button>
                                </div>
                            )}

                            <div className="rounded-lg border dark:border-slate-800">
                                <DataTable
                                    table={table}
                                    isLoading={false}
                                    isError={false}
                                    columnCount={columns.length}
                                    errorMessage="No mapping rows found."
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
