/* eslint-disable react-hooks/incompatible-library */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Edit2, Plus, Trash2, Eye, ArrowLeft, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { getCoreRowModel, getFilteredRowModel, getPaginationRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { parse } from "date-fns";
import { useAlert } from "@/context/AlertContext";
import { DatePickerInput } from "@/components/DatePickerInput";
import { DataTable } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import { type PFConfig, getStoredPFConfigs, saveStoredPFConfigs } from "./pfStore";

type PFConfigRecord = {
    id: string;
    effectiveDate: string;
    branch: string;
    salaryHead: string;
    formulaDescription: string;
    pfUpperLimit: string;
    hrCompany: string;
    status: string;
    rawConfig: PFConfig;
};

function toConfigRecord(config: PFConfig): PFConfigRecord {
    const limitNum = Number(config.pfUpperLimit);
    const formattedLimit = Number.isFinite(limitNum) && config.pfUpperLimit !== ""
        ? `₹ ${limitNum.toFixed(2)}`
        : "-";
    return {
        id: config.id,
        effectiveDate: config.effectiveDate,
        branch: config.branch,
        salaryHead: config.salaryHead,
        formulaDescription: config.formulaDescription,
        pfUpperLimit: formattedLimit,
        hrCompany: config.hrCompany,
        status: config.active ? "Active" : "Inactive",
        rawConfig: config,
    };
}

type PFFilters = {
    fromDate: string;
    toDate: string;
    branch: string;
    salaryHead: string;
    status: string;
    effectiveDate: string;
    search: string;
};

const emptyFilters: PFFilters = {
    fromDate: "",
    toDate: "",
    branch: "",
    salaryHead: "",
    status: "",
    effectiveDate: "",
    search: "",
};

export default function PFConfigList() {
    const { showAlert } = useAlert();
    const navigate = useNavigate();

    const [configs, setConfigs] = useState<PFConfig[]>(() => getStoredPFConfigs());
    const data = useMemo(() => configs.map(toConfigRecord), [configs]);
    const [draftFilters, setDraftFilters] = useState<PFFilters>(emptyFilters);
    const [appliedFilters, setAppliedFilters] = useState<PFFilters>(emptyFilters);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const updateDraftFilter = <K extends keyof PFFilters>(key: K, value: PFFilters[K]) => {
        setDraftFilters((prev) => ({ ...prev, [key]: value }));
    };

    const hasActiveFilters =
        Object.values(draftFilters).some((val) => val.trim() !== "") ||
        Object.values(appliedFilters).some((val) => val.trim() !== "");

    const applyFilters = () => {
        if (draftFilters.fromDate && draftFilters.toDate) {
            const from = parse(draftFilters.fromDate, "dd-MM-yyyy", new Date());
            const to = parse(draftFilters.toDate, "dd-MM-yyyy", new Date());
            if (from > to) {
                showAlert({
                    title: "Invalid Date Range",
                    description: "From Date cannot be greater than To Date",
                    variant: "error",
                });
                return;
            }
        }
        setAppliedFilters(draftFilters);
        setPageIndex(0);
    };

    const handleClearFilters = () => {
        setDraftFilters(emptyFilters);
        setAppliedFilters(emptyFilters);
        setPageIndex(0);
    };

    const branches = useMemo(() => Array.from(new Set(data.map((item) => item.branch))), [data]);
    const salaryHeads = useMemo(() => Array.from(new Set(data.map((item) => item.salaryHead))), [data]);
    const statuses = useMemo(() => Array.from(new Set(data.map((item) => item.status))), [data]);
    const effectiveDates = useMemo(() => Array.from(new Set(data.map((item) => item.effectiveDate))), [data]);

    const columns = useMemo<ColumnDef<PFConfigRecord>[]>(
        () => [
            {
                id: "srNo",
                header: "Sr. No.",
                cell: (info) => info.row.index + 1,
            },
            {
                accessorKey: "effectiveDate",
                header: "Effective Date",
            },
            {
                accessorKey: "branch",
                header: "Branch",
            },
            {
                accessorKey: "salaryHead",
                header: "Salary Head",
            },
            {
                accessorKey: "formulaDescription",
                header: "Formula Description",
            },
            {
                accessorKey: "pfUpperLimit",
                header: "PF Upper Limit",
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ row }) => {
                    const status = row.original.status;
                    return (
                        <Badge
                            className={`${status === "Active"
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
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-500 hover:text-theme hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/pf/view/${row.original.id}`, {
                                    state: { config: row.original.rawConfig, mode: "view" },
                                });
                            }}
                            title="View Details"
                        >
                            <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-yellow-600 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950/20 rounded-md cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/pf/edit/${row.original.id}`, {
                                    state: { config: row.original.rawConfig, mode: "edit" },
                                });
                            }}
                            title="Edit"
                        >
                            <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer"
                            onClick={async (e) => {
                                e.stopPropagation();
                                const res = await showAlert({
                                    title: "Confirm Delete",
                                    description: "Are you sure you want to delete this PF Configuration? This action cannot be undone.",
                                    variant: "danger",
                                    confirmation: true,
                                    buttonText: "Delete",
                                });
                                if (res.isConfirmed) {
                                    setConfigs((prev) => {
                                        const next = prev.filter((item) => item.id !== row.original.id);
                                        saveStoredPFConfigs(next);
                                        return next;
                                    });
                                    showAlert({
                                        title: "Deleted",
                                        description: "PF Configuration deleted successfully.",
                                        variant: "success",
                                    });
                                }
                            }}
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                ),
            },
        ],
        [navigate, showAlert]
    );

    const filteredData = useMemo(() => {
        return data.filter((row) => {
            const searchTerm = appliedFilters.search.trim().toLowerCase();
            if (
                searchTerm &&
                !row.branch.toLowerCase().includes(searchTerm) &&
                !row.hrCompany.toLowerCase().includes(searchTerm) &&
                !row.salaryHead.toLowerCase().includes(searchTerm) &&
                !row.formulaDescription.toLowerCase().includes(searchTerm)
            ) {
                return false;
            }

            if (appliedFilters.status && appliedFilters.status !== "all" && row.status !== appliedFilters.status) {
                return false;
            }

            if (appliedFilters.branch && appliedFilters.branch !== "all" && row.branch !== appliedFilters.branch) {
                return false;
            }

            if (appliedFilters.salaryHead && appliedFilters.salaryHead !== "all" && row.salaryHead !== appliedFilters.salaryHead) {
                return false;
            }

            if (appliedFilters.effectiveDate && appliedFilters.effectiveDate !== "all" && row.effectiveDate !== appliedFilters.effectiveDate) {
                return false;
            }

            if (appliedFilters.fromDate || appliedFilters.toDate) {
                const rowDate = parse(row.effectiveDate, "dd-MM-yyyy", new Date());
                const from = appliedFilters.fromDate ? parse(appliedFilters.fromDate, "dd-MM-yyyy", new Date()) : null;
                const to = appliedFilters.toDate ? parse(appliedFilters.toDate, "dd-MM-yyyy", new Date()) : null;

                return (!from || rowDate >= from) && (!to || rowDate <= to);
            }

            return true;
        });
    }, [data, appliedFilters]);

    const table = useReactTable({
        data: filteredData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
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

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/master")}>
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white" />
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold text-[#202C4B] dark:text-white">PF Master</h1>
                    </div>
                </div>
                <div className="flex flex-1 justify-end gap-2 ml-2">
                    <Button
                        className="px-4 py-2 rounded-sm text-white text-sm font-medium bg-theme hover:bg-theme/90"
                        onClick={() => navigate("/pf/add")}
                    >
                        <Plus /> PF Configuration
                    </Button>
                </div>
            </div>

            <Card className="p-4 gap-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
                <div className="flex items-center justify-between flex-wrap border-b dark:border-gray-700 gap-4 pb-4">
                    <div className="text-lg font-semibold">PF Configuration List</div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 flex-wrap">
                        <DatePickerInput
                            value={draftFilters.fromDate}
                            onChange={(val) => updateDraftFilter("fromDate", val)}
                            placeholder="From Date"
                        />
                        <DatePickerInput
                            value={draftFilters.toDate}
                            onChange={(val) => updateDraftFilter("toDate", val)}
                            placeholder="To Date"
                        />

                        <Select value={draftFilters.branch} onValueChange={(val) => updateDraftFilter("branch", val)}>
                            <SelectTrigger className="w-40 rounded-lg shadow-none">
                                <SelectValue placeholder="Branches" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Branches</SelectItem>
                                {branches.map((b) => (
                                    <SelectItem key={b} value={b}>{b}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={draftFilters.salaryHead} onValueChange={(val) => updateDraftFilter("salaryHead", val)}>
                            <SelectTrigger className="w-40 rounded-lg shadow-none">
                                <SelectValue placeholder="Salary Head" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Salary Heads</SelectItem>
                                {salaryHeads.map((sh) => (
                                    <SelectItem key={sh} value={sh}>{sh}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={draftFilters.status} onValueChange={(val) => updateDraftFilter("status", val)}>
                            <SelectTrigger className="w-40 rounded-lg shadow-none">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                {statuses.map((st) => (
                                    <SelectItem key={st} value={st}>{st}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={draftFilters.effectiveDate} onValueChange={(val) => updateDraftFilter("effectiveDate", val)}>
                            <SelectTrigger className="w-40 rounded-lg shadow-none">
                                <SelectValue placeholder="Effective Date" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Effective Dates</SelectItem>
                                {effectiveDates.map((ed) => (
                                    <SelectItem key={ed} value={ed}>{ed}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="relative">
                            <Input
                                placeholder="Search by Branch"
                                value={draftFilters.search}
                                onChange={(e) => updateDraftFilter("search", e.target.value)}
                                className="w-auto pr-8"
                            />
                            {draftFilters.search && (
                                <button
                                    type="button"
                                    onClick={() => updateDraftFilter("search", "")}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            )}
                        </div>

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
                                variant="outline"
                                onClick={handleClearFilters}
                                className="h-9 px-4 gap-2 cursor-pointer hover:text-red-600 hover:border-red-300 hover:bg-red-50 dark:hover:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950/20 transition-colors"
                            >
                                Clear
                            </Button>
                        )}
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
            </Card>
        </div>
    );
}
