/* eslint-disable react-hooks/incompatible-library */
import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ClipboardList,
    Edit2,
    Eye,
    Info,
    Play,
    Plus,
    RotateCcw,
    Search,
    Send,
    Trash2,
    X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePickerInput } from "@/components/DatePickerInput";
import { DataTable } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import { getCoreRowModel, getPaginationRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { useAlert } from "@/context/AlertContext";
import {
    type HeadLimitConfig,
    getStoredHeadLimitConfigs,
    saveStoredHeadLimitConfigs,
} from "./headManagementStore";

type HeadManagementTab = "limit" | "initialize" | "process";
type InitializeScope = "All Employees" | "Grade Wise" | "Designation Wise" | "Grade + Designation Wise";
type ProcessActionType = "Add Amount" | "Delete Amount";

type LimitFilters = {
    effectiveDate: string;
    salaryHead: string;
    status: string;
    search: string;
};

type InitializeFormState = {
    salaryHead: string;
    fixedAmount: string;
    effectiveMonth: string;
    scope: InitializeScope;
    grade: string;
    designation: string;
    remarks: string;
};

type ProcessFormState = {
    processMonth: string;
    salaryHead: string;
    amount: string;
    action: ProcessActionType;
    revertNextMonth: boolean;
    remarks: string;
};

const SALARY_HEAD_OPTIONS = [
    "HRA",
    "Basic",
    "DA",
    "Conveyance",
    "Special Allowance",
    "Bonus",
    "PF",
    "PTAX",
];

const GRADE_OPTIONS = ["Officer", "Manager", "Executive", "Staff", "Trainee", "All"];
const DESIGNATION_OPTIONS = [
    "Developer",
    "Senior Developer",
    "Team Lead",
    "HR Executive",
    "Manager",
    "Accountant",
    "All",
];

const emptyFilters: LimitFilters = {
    effectiveDate: "",
    salaryHead: "",
    status: "",
    search: "",
};

const emptyInitializeForm: InitializeFormState = {
    salaryHead: "",
    fixedAmount: "",
    effectiveMonth: "",
    scope: "All Employees",
    grade: "",
    designation: "",
    remarks: "",
};

const emptyProcessForm: ProcessFormState = {
    processMonth: "",
    salaryHead: "",
    amount: "",
    action: "Add Amount",
    revertNextMonth: false,
    remarks: "",
};

const DA_TAB_TRIGGER_CLASS =
    "px-4 py-2 text-xs font-semibold rounded-sm data-[state=active]:bg-theme! data-[state=active]:text-white! data-[state=active]:shadow-sm border-none bg-transparent cursor-pointer";

const RED_HOVER_BUTTON_CLASS =
    "cursor-pointer hover:text-red-600 hover:border-red-300 hover:bg-red-50 dark:hover:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950/20 transition-colors";

const formatAmountDisplay = (value: number | string | "") => {
    if (value === "" || value === null || value === undefined) return "-";
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return "-";
    return numeric.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
};

export default function HeadManagementList() {
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [activeTab, setActiveTab] = useState<HeadManagementTab>("limit");
    const [configs, setConfigs] = useState<HeadLimitConfig[]>(() => getStoredHeadLimitConfigs());
    const [draftFilters, setDraftFilters] = useState<LimitFilters>(emptyFilters);
    const [appliedFilters, setAppliedFilters] = useState<LimitFilters>(emptyFilters);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const [initForm, setInitForm] = useState<InitializeFormState>(emptyInitializeForm);
    const [initProcessed, setInitProcessed] = useState(false);

    const [processForm, setProcessForm] = useState<ProcessFormState>(emptyProcessForm);
    const [processCompleted, setProcessCompleted] = useState(false);

    const updateDraftFilter = <K extends keyof LimitFilters>(key: K, value: LimitFilters[K]) => {
        setDraftFilters((prev) => ({ ...prev, [key]: value }));
    };

    const hasActiveFilters =
        Object.values(draftFilters).some((val) => val.trim() !== "") ||
        Object.values(appliedFilters).some((val) => val.trim() !== "");

    const applyFilters = () => {
        setAppliedFilters(draftFilters);
        setPageIndex(0);
    };

    const handleClearFilters = () => {
        setDraftFilters(emptyFilters);
        setAppliedFilters(emptyFilters);
        setPageIndex(0);
    };

    const handleDelete = useCallback(
        async (id: string) => {
            const res = await showAlert({
                title: "Confirm Delete",
                description: "Are you sure you want to delete this Head Limit configuration? This action cannot be undone.",
                variant: "danger",
                confirmation: true,
                buttonText: "Delete",
            });
            if (res.isConfirmed) {
                setConfigs((prev) => {
                    const next = prev.filter((item) => item.id !== id);
                    saveStoredHeadLimitConfigs(next);
                    return next;
                });
                showAlert({
                    title: "Deleted",
                    description: "Head Limit configuration deleted successfully.",
                    variant: "success",
                });
            }
        },
        [showAlert]
    );

    const filteredData = useMemo(() => {
        return configs.filter((item) => {
            if (appliedFilters.effectiveDate && item.effectiveDate !== appliedFilters.effectiveDate) {
                return false;
            }
            if (
                appliedFilters.salaryHead &&
                appliedFilters.salaryHead !== "all" &&
                item.salaryHead !== appliedFilters.salaryHead
            ) {
                return false;
            }
            if (appliedFilters.status && appliedFilters.status !== "all") {
                const isActive = appliedFilters.status === "Active";
                if (item.active !== isActive) return false;
            }
            if (appliedFilters.search.trim()) {
                const q = appliedFilters.search.toLowerCase();
                const haystack = [item.salaryHead, item.branchGrade, item.formula, item.grade, item.metroCity]
                    .join(" ")
                    .toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }, [configs, appliedFilters]);

    const columns = useMemo<ColumnDef<HeadLimitConfig>[]>(
        () => [
            {
                id: "srNo",
                header: "Sr. No.",
                cell: ({ row }) => pageIndex * pageSize + row.index + 1,
            },
            {
                accessorKey: "effectiveDate",
                header: "Effective Date",
            },
            {
                accessorKey: "salaryHead",
                header: "Salary Head",
                cell: ({ row }) => (
                    <span className="font-semibold text-[#202C4B] dark:text-white">
                        {row.original.salaryHead}
                    </span>
                ),
            },
            {
                accessorKey: "branchGrade",
                header: "Branch/Grade",
            },
            {
                accessorKey: "formula",
                header: "Formula",
            },
            {
                accessorKey: "minLimit",
                header: "Min Limit",
                cell: ({ row }) => formatAmountDisplay(row.original.minLimit),
            },
            {
                accessorKey: "maxLimit",
                header: "Max Limit",
                cell: ({ row }) => formatAmountDisplay(row.original.maxLimit),
            },
            {
                accessorKey: "percentage",
                header: "Percentage (%)",
                cell: ({ row }) => formatAmountDisplay(row.original.percentage),
            },
            {
                accessorKey: "active",
                header: "Status",
                cell: ({ row }) => {
                    const status = row.original.active ? "Active" : "Inactive";
                    return (
                        <Badge
                            className={`${row.original.active
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200"
                                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200"
                                } border-none`}
                        >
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
                            size="icon"
                            variant="ghost"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/head-management/view/${row.original.id}`, {
                                    state: { config: row.original, mode: "view" },
                                });
                            }}
                            className="h-8 w-8 text-slate-500 hover:text-theme hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                            title="View Details"
                        >
                            <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/head-management/edit/${row.original.id}`, {
                                    state: { config: row.original, mode: "edit" },
                                });
                            }}
                            className="h-8 w-8 text-yellow-600 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950/20 rounded-md cursor-pointer"
                            title="Edit"
                        >
                            <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(row.original.id);
                            }}
                            className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer"
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                ),
            },
        ],
        [handleDelete, navigate, pageIndex, pageSize]
    );

    const table = useReactTable({
        data: filteredData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        state: {
            pagination: {
                pageIndex,
                pageSize,
            },
        },
        onPaginationChange: (updater) => {
            if (typeof updater === "function") {
                const next = updater({ pageIndex, pageSize });
                setPageIndex(next.pageIndex);
                setPageSize(next.pageSize);
            } else {
                setPageIndex(updater.pageIndex);
                setPageSize(updater.pageSize);
            }
        },
    });

    const isGradeRequired =
        initForm.scope === "Grade Wise" || initForm.scope === "Grade + Designation Wise";
    const isDesignationRequired =
        initForm.scope === "Designation Wise" || initForm.scope === "Grade + Designation Wise";

    const initScopeSummary = useMemo(() => {
        if (!initForm.salaryHead && !initForm.fixedAmount && !initForm.effectiveMonth) {
            return "-";
        }
        if (initForm.scope === "Grade Wise" && initForm.grade) {
            return `${initForm.scope} (${initForm.grade})`;
        }
        if (initForm.scope === "Designation Wise" && initForm.designation) {
            return `${initForm.scope} (${initForm.designation})`;
        }
        if (initForm.scope === "Grade + Designation Wise" && (initForm.grade || initForm.designation)) {
            return `${initForm.scope} (${initForm.grade || "-"} / ${initForm.designation || "-"})`;
        }
        return initForm.scope;
    }, [initForm]);

    const handleResetInitialize = () => {
        setInitForm(emptyInitializeForm);
        setInitProcessed(false);
    };

    const handleInitializeSubmit = async () => {
        if (!initForm.salaryHead) {
            showAlert({ title: "Validation Error", description: "Please select a Salary Head.", variant: "error" });
            return;
        }
        if (!initForm.fixedAmount || Number(initForm.fixedAmount) <= 0) {
            showAlert({ title: "Validation Error", description: "Please enter a valid Fixed Amount.", variant: "error" });
            return;
        }
        if (!initForm.effectiveMonth) {
            showAlert({ title: "Validation Error", description: "Please select an Effective Month.", variant: "error" });
            return;
        }
        if (isGradeRequired && !initForm.grade) {
            showAlert({ title: "Validation Error", description: "Please select a Grade.", variant: "error" });
            return;
        }
        if (isDesignationRequired && !initForm.designation) {
            showAlert({ title: "Validation Error", description: "Please select a Designation.", variant: "error" });
            return;
        }

        const res = await showAlert({
            title: "Confirm Initialization",
            description: `Initialize ₹${formatAmountDisplay(initForm.fixedAmount)} for ${initForm.salaryHead} (${initScopeSummary}) effective ${initForm.effectiveMonth}?`,
            variant: "info",
            confirmation: true,
            buttonText: "Initialize Amount",
        });

        if (res.isConfirmed) {
            setInitProcessed(true);
            showAlert({
                title: "Success",
                description: `Fixed amount for ${initForm.salaryHead} initialized successfully.`,
                variant: "success",
            });
        }
    };

    const handleResetProcess = () => {
        setProcessForm(emptyProcessForm);
        setProcessCompleted(false);
    };

    const handleProcessSubmit = async () => {
        if (!processForm.processMonth) {
            showAlert({ title: "Validation Error", description: "Please select a Process Month.", variant: "error" });
            return;
        }
        if (!processForm.salaryHead) {
            showAlert({ title: "Validation Error", description: "Please select a Salary Head.", variant: "error" });
            return;
        }
        if (!processForm.amount || Number(processForm.amount) <= 0) {
            showAlert({ title: "Validation Error", description: "Please enter a valid Amount.", variant: "error" });
            return;
        }

        const res = await showAlert({
            title: "Confirm Process",
            description: `${processForm.action} of ₹${formatAmountDisplay(processForm.amount)} for ${processForm.salaryHead} in ${processForm.processMonth}?`,
            variant: "info",
            confirmation: true,
            buttonText: "Process",
        });

        if (res.isConfirmed) {
            setProcessCompleted(true);
            showAlert({
                title: "Processed",
                description: `${processForm.action} completed for ${processForm.salaryHead} (${processForm.processMonth}).`,
                variant: "success",
            });
        }
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/master")}>
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white" />
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold text-[#202C4B] dark:text-white">Head Management</h1>
                    </div>
                </div>

                {activeTab === "limit" && (
                    <Button
                        type="button"
                        className="px-4 py-2 rounded-sm text-white text-sm font-medium bg-theme hover:bg-theme/90 cursor-pointer"
                        onClick={() => navigate("/head-management/add")}
                    >
                        <Plus /> New Configuration
                    </Button>
                )}
            </div>

            {/* Main Card with DA Master-style Tab Switch */}
            <Card className="bg-white dark:bg-background border dark:border-gray-700 shadow-sm overflow-hidden rounded-sm p-4 gap-4">
                <Tabs
                    value={activeTab}
                    onValueChange={(value) => setActiveTab(value as HeadManagementTab)}
                    className="w-full flex flex-col gap-4"
                >
                    <div className="pb-4 border-b dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                        <TabsList className="bg-slate-100 dark:bg-gray-800 p-1 rounded-sm gap-0 flex flex-wrap h-auto">
                            <TabsTrigger value="limit" className={DA_TAB_TRIGGER_CLASS}>
                                Head Wise Limit ({configs.length})
                            </TabsTrigger>
                            <TabsTrigger value="initialize" className={DA_TAB_TRIGGER_CLASS}>
                                Head Wise Initialize
                            </TabsTrigger>
                            <TabsTrigger value="process" className={DA_TAB_TRIGGER_CLASS}>
                                Add / Delete Process
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    {/* Tab 1: Head Wise Limit */}
                    <TabsContent value="limit" className="mt-0 flex flex-col gap-4 focus-visible:outline-none">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-2 flex-wrap">
                                <DatePickerInput
                                    value={draftFilters.effectiveDate}
                                    onChange={(val) => updateDraftFilter("effectiveDate", val)}
                                    placeholder="Effective Date"
                                    className="h-9 px-2.5 rounded-lg shadow-none text-xs"
                                />

                                <Select
                                    value={draftFilters.salaryHead}
                                    onValueChange={(val) => updateDraftFilter("salaryHead", val)}
                                >
                                    <SelectTrigger size="default" className="w-40 h-9 rounded-lg shadow-none">
                                        <SelectValue placeholder="Salary Head" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Heads</SelectItem>
                                        {SALARY_HEAD_OPTIONS.map((head) => (
                                            <SelectItem key={head} value={head}>
                                                {head}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={draftFilters.status}
                                    onValueChange={(val) => updateDraftFilter("status", val)}
                                >
                                    <SelectTrigger size="default" className="w-32 h-9 rounded-lg shadow-none">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All</SelectItem>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>

                                <div className="relative w-full sm:w-56">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                                    <Input
                                        placeholder="Search Salary Head or Formula"
                                        value={draftFilters.search}
                                        onChange={(e) => updateDraftFilter("search", e.target.value)}
                                        className="pl-9 pr-8 h-9 text-xs"
                                    />
                                    {draftFilters.search && (
                                        <button
                                            type="button"
                                            onClick={() => updateDraftFilter("search", "")}
                                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer transition-colors"
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>

                                <Button
                                    type="button"
                                    onClick={applyFilters}
                                    className="h-9 px-4 gap-2 bg-theme text-white dark:bg-theme dark:text-white cursor-pointer"
                                >
                                    Filters
                                </Button>

                                {hasActiveFilters && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleClearFilters}
                                        className={`h-9 px-4 gap-2 ${RED_HOVER_BUTTON_CLASS}`}
                                    >
                                        Clear
                                    </Button>
                                )}
                            </div>

                            <div className="flex items-center gap-2 ml-auto">
                                <div className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                    Row Per Page
                                </div>
                                <Select
                                    value={String(pageSize)}
                                    onValueChange={(val) => {
                                        setPageSize(Number(val));
                                        setPageIndex(0);
                                    }}
                                >
                                    <SelectTrigger size="default" className="w-20 h-9 rounded-lg shadow-none">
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
                    </TabsContent>

                    {/* Tab 2: Head Wise Initialize */}
                    <TabsContent value="initialize" className="mt-0 flex flex-col gap-6 focus-visible:outline-none">
                        
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Left Input Section */}
                            <div className="lg:col-span-8 flex flex-col gap-5">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                                    {/* Column 1: Core Fields */}
                                    <div className="md:col-span-5 flex flex-col gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Salary Head <span className="text-red-500">*</span>
                                            </Label>
                                            <Select
                                                value={initForm.salaryHead}
                                                onValueChange={(val) => {
                                                    setInitForm((prev) => ({ ...prev, salaryHead: val }));
                                                    setInitProcessed(false);
                                                }}
                                            >
                                                <SelectTrigger size="lg" className="w-full h-10 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white">
                                                    <SelectValue placeholder="Select Salary Head" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {SALARY_HEAD_OPTIONS.map((head) => (
                                                        <SelectItem key={head} value={head}>
                                                            {head}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Fixed Amount (₹) <span className="text-red-500">*</span>
                                            </Label>
                                            <InputGroup className="h-10 border-slate-200 dark:border-slate-800">
                                                <InputGroupInput
                                                    type="number"
                                                    min="0"
                                                    placeholder="Enter amount"
                                                    className="text-xs"
                                                    value={initForm.fixedAmount}
                                                    onChange={(e) => {
                                                        setInitForm((prev) => ({ ...prev, fixedAmount: e.target.value }));
                                                        setInitProcessed(false);
                                                    }}
                                                />
                                                <InputGroupAddon align="inline-end">
                                                    <InputGroupText className="text-xs font-semibold">₹</InputGroupText>
                                                </InputGroupAddon>
                                            </InputGroup>
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Effective Month <span className="text-red-500">*</span>
                                            </Label>
                                            <DatePickerInput
                                                value={initForm.effectiveMonth}
                                                onChange={(val) => {
                                                    setInitForm((prev) => ({ ...prev, effectiveMonth: val }));
                                                    setInitProcessed(false);
                                                }}
                                                valueFormat="MMM-yyyy"
                                                displayFormat="MMM-yyyy"
                                                placeholder="Select Effective Month"
                                                className="w-full h-10 px-2.5 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">Remarks</Label>
                                            <div className="relative">
                                                <Textarea
                                                    maxLength={250}
                                                    placeholder="Enter remarks (optional)"
                                                    value={initForm.remarks}
                                                    onChange={(e) =>
                                                        setInitForm((prev) => ({ ...prev, remarks: e.target.value }))
                                                    }
                                                    className="min-h-24 pb-6 resize-none text-xs border-slate-200 dark:border-slate-800"
                                                />
                                                <span className="absolute right-2.5 bottom-2 text-[11px] text-muted-foreground">
                                                    {initForm.remarks.length} / 250
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Column 2: Initialize For & Target Scope */}
                                    <div className="md:col-span-7 flex flex-col gap-4">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                                            <div className="space-y-3">
                                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                    Initialize For <span className="text-red-500">*</span>
                                                </Label>
                                                <RadioGroup
                                                    value={initForm.scope}
                                                    onValueChange={(val) => {
                                                        const nextScope = val as InitializeScope;
                                                        setInitForm((prev) => ({
                                                            ...prev,
                                                            scope: nextScope,
                                                            grade:
                                                                nextScope === "Grade Wise" ||
                                                                    nextScope === "Grade + Designation Wise"
                                                                    ? prev.grade
                                                                    : "",
                                                            designation:
                                                                nextScope === "Designation Wise" ||
                                                                    nextScope === "Grade + Designation Wise"
                                                                    ? prev.designation
                                                                    : "",
                                                        }));
                                                        setInitProcessed(false);
                                                    }}
                                                    className="flex flex-col gap-3 pt-1"
                                                >
                                                    {(
                                                        [
                                                            "All Employees",
                                                            "Grade Wise",
                                                            "Designation Wise",
                                                            "Grade + Designation Wise",
                                                        ] as const
                                                    ).map((scopeOption) => (
                                                        <label
                                                            key={scopeOption}
                                                            className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                                                        >
                                                            <RadioGroupItem value={scopeOption} />
                                                            <span>{scopeOption}</span>
                                                        </label>
                                                    ))}
                                                </RadioGroup>
                                            </div>

                                            <div className="border border-slate-200 dark:border-slate-800 rounded-sm p-4 bg-slate-50/50 dark:bg-zinc-900/40 flex flex-col gap-4">
                                                <div className="space-y-2">
                                                    <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                        Grade {isGradeRequired && <span className="text-red-500">*</span>}
                                                    </Label>
                                                    <Select
                                                        disabled={!isGradeRequired}
                                                        value={initForm.grade}
                                                        onValueChange={(val) => {
                                                            setInitForm((prev) => ({ ...prev, grade: val }));
                                                            setInitProcessed(false);
                                                        }}
                                                    >
                                                        <SelectTrigger size="lg" className="w-full h-10 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white">
                                                            <SelectValue placeholder="Select Grade" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {GRADE_OPTIONS.map((grade) => (
                                                                <SelectItem key={grade} value={grade}>
                                                                    {grade}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                        Designation{" "}
                                                        {isDesignationRequired && (
                                                            <span className="text-red-500">*</span>
                                                        )}
                                                    </Label>
                                                    <Select
                                                        disabled={!isDesignationRequired}
                                                        value={initForm.designation}
                                                        onValueChange={(val) => {
                                                            setInitForm((prev) => ({ ...prev, designation: val }));
                                                            setInitProcessed(false);
                                                        }}
                                                    >
                                                        <SelectTrigger size="lg" className="w-full h-10 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white">
                                                            <SelectValue placeholder="Select Designation" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {DESIGNATION_OPTIONS.map((designation) => (
                                                                <SelectItem key={designation} value={designation}>
                                                                    {designation}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2.5 rounded-sm border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-zinc-900/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                                            <Info className="w-4 h-4 text-theme shrink-0" />
                                            <span>
                                                This will set the fixed amount for the selected salary head as per the chosen scope.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Process Summary Card */}
                            <div className="lg:col-span-4 flex flex-col justify-between gap-4 h-full">
                                <div className="border border-slate-200 dark:border-slate-800 rounded-sm p-4 bg-slate-50/50 dark:bg-zinc-900/30 flex flex-col gap-3">
                                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-2.5">
                                        <ClipboardList className="w-4 h-4" />
                                        <span>Process Summary</span>
                                    </div>

                                    <div className="flex flex-col gap-2.5 text-xs">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Salary Head</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right">
                                                {initForm.salaryHead || "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Amount (₹)</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right tabular-nums">
                                                {initForm.fixedAmount ? formatAmountDisplay(initForm.fixedAmount) : "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Initialize For</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right">
                                                {initScopeSummary}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Effective Month</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right">
                                                {initForm.effectiveMonth || "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 pt-1">
                                            <span className="text-muted-foreground">Status</span>
                                            {initProcessed ? (
                                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200 border-none">
                                                    Processed
                                                </Badge>
                                            ) : (
                                                <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 border-none">
                                                    Ready To Process
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleResetInitialize}
                                        className={`h-10 px-4 text-xs font-bold gap-1.5 ${RED_HOVER_BUTTON_CLASS}`}
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        Reset
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={handleInitializeSubmit}
                                        className="h-10 px-5 text-xs font-bold rounded-sm bg-theme hover:bg-theme/90 text-white gap-1.5 cursor-pointer"
                                    >
                                        <Send className="w-3.5 h-3.5" />
                                        Initialize Amount
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Tab 3: Add / Delete Process */}
                    <TabsContent value="process" className="mt-0 flex flex-col gap-6 focus-visible:outline-none">

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Left Input Section */}
                            <div className="lg:col-span-8 flex flex-col gap-5">
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-4 items-start">
                                    <div className="xl:col-span-3 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Process Month <span className="text-red-500">*</span>
                                        </Label>
                                        <DatePickerInput
                                            value={processForm.processMonth}
                                            onChange={(val) => {
                                                setProcessForm((prev) => ({ ...prev, processMonth: val }));
                                                setProcessCompleted(false);
                                            }}
                                            valueFormat="MMM-yyyy"
                                            displayFormat="MMM-yyyy"
                                            placeholder="Select Month"
                                            className="w-full h-10 px-2.5 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs"
                                        />
                                    </div>

                                    <div className="xl:col-span-3 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Salary Head <span className="text-red-500">*</span>
                                        </Label>
                                        <Select
                                            value={processForm.salaryHead}
                                            onValueChange={(val) => {
                                                setProcessForm((prev) => ({ ...prev, salaryHead: val }));
                                                setProcessCompleted(false);
                                            }}
                                        >
                                            <SelectTrigger size="lg" className="w-full h-10 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white">
                                                <SelectValue placeholder="Select Salary Head" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SALARY_HEAD_OPTIONS.map((head) => (
                                                    <SelectItem key={head} value={head}>
                                                        {head}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="xl:col-span-3 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Amount (₹) <span className="text-red-500">*</span>
                                        </Label>
                                        <InputGroup className="h-10 border-slate-200 dark:border-slate-800">
                                            <InputGroupInput
                                                type="number"
                                                min="0"
                                                placeholder="Enter amount"
                                                className="text-xs"
                                                value={processForm.amount}
                                                onChange={(e) => {
                                                    setProcessForm((prev) => ({ ...prev, amount: e.target.value }));
                                                    setProcessCompleted(false);
                                                }}
                                            />
                                            <InputGroupAddon align="inline-end">
                                                <InputGroupText className="text-xs font-semibold">₹</InputGroupText>
                                            </InputGroupAddon>
                                        </InputGroup>
                                    </div>

                                    <div className="xl:col-span-3 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Action <span className="text-red-500">*</span>
                                        </Label>
                                        <RadioGroup
                                            value={processForm.action}
                                            onValueChange={(val) => {
                                                setProcessForm((prev) => ({
                                                    ...prev,
                                                    action: val as ProcessActionType,
                                                }));
                                                setProcessCompleted(false);
                                            }}
                                            className="flex flex-col gap-2 pt-0.5"
                                        >
                                            {(["Add Amount", "Delete Amount"] as const).map((act) => (
                                                <label
                                                    key={act}
                                                    className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                                                >
                                                    <RadioGroupItem value={act} />
                                                    <span>{act}</span>
                                                </label>
                                            ))}
                                        </RadioGroup>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">Revert Previous Process</Label>
                                    <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer w-fit">
                                        <Checkbox
                                            checked={processForm.revertNextMonth}
                                            onCheckedChange={(checked) => {
                                                setProcessForm((prev) => ({
                                                    ...prev,
                                                    revertNextMonth: Boolean(checked),
                                                }));
                                                setProcessCompleted(false);
                                            }}
                                        />
                                        <span>Automatically revert in next month</span>
                                    </label>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">Remarks (optional)</Label>
                                    <div className="relative">
                                        <Textarea
                                            maxLength={250}
                                            placeholder="Enter remarks (optional)"
                                            value={processForm.remarks}
                                            onChange={(e) =>
                                                setProcessForm((prev) => ({ ...prev, remarks: e.target.value }))
                                            }
                                            className="min-h-24 pb-6 resize-none text-xs border-slate-200 dark:border-slate-800"
                                        />
                                        <span className="absolute right-2.5 bottom-2 text-[11px] text-muted-foreground">
                                            {processForm.remarks.length} / 250
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2.5 rounded-sm border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-zinc-900/40 px-3.5 py-2.5 text-xs text-muted-foreground">
                                    <Info className="w-4 h-4 text-theme shrink-0" />
                                    <span>
                                        This process will be applied to the payroll for the selected month for the selected head.
                                    </span>
                                </div>
                            </div>

                            {/* Right Process Summary Card */}
                            <div className="lg:col-span-4 flex flex-col justify-between gap-4 h-full">
                                <div className="border border-slate-200 dark:border-slate-800 rounded-sm p-4 bg-slate-50/50 dark:bg-zinc-900/30 flex flex-col gap-3">
                                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-2.5">
                                        <ClipboardList className="w-4 h-4" />
                                        <span>Process Summary</span>
                                    </div>

                                    <div className="flex flex-col gap-2.5 text-xs">
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Process Month</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right">
                                                {processForm.processMonth || "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Salary Head</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right">
                                                {processForm.salaryHead || "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Amount (₹)</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right tabular-nums">
                                                {processForm.amount ? formatAmountDisplay(processForm.amount) : "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Action</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right">
                                                {processForm.salaryHead || processForm.amount || processForm.processMonth
                                                    ? processForm.action
                                                    : "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4">
                                            <span className="text-muted-foreground">Revert Next Month</span>
                                            <span className="font-semibold text-[#202C4B] dark:text-white text-right">
                                                {processForm.salaryHead || processForm.amount || processForm.processMonth
                                                    ? processForm.revertNextMonth
                                                        ? "Yes"
                                                        : "No"
                                                    : "-"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-4 pt-1">
                                            <span className="text-muted-foreground">Status</span>
                                            {processCompleted ? (
                                                <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200 border-none">
                                                    Processed
                                                </Badge>
                                            ) : (
                                                <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 border-none">
                                                    Ready To Process
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleResetProcess}
                                        className={`h-10 px-4 text-xs font-bold gap-1.5 ${RED_HOVER_BUTTON_CLASS}`}
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        Reset
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={handleProcessSubmit}
                                        className="h-10 px-5 text-xs font-bold rounded-sm bg-theme hover:bg-theme/90 text-white gap-1.5 cursor-pointer"
                                    >
                                        <Play className="w-3.5 h-3.5" />
                                        Process
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </Card>
        </div>
    );
}
