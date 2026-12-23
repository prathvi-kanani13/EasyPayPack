import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ArrowLeft, Eye, Edit2, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAlert } from "@/context/AlertContext";
import {
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
    type ColumnDef
} from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import {
    type SlabConfigRecord,
    getStoredSlabConfigs,
    saveStoredSlabConfigs,
} from "./slabSalaryStore";

interface SlabListFilters {
    search: string;
    grade: string;
    status: string;
}

const emptyFilters: SlabListFilters = {
    search: "",
    grade: "",
    status: "",
};

export default function GradeDesignationSlabList() {
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [data, setData] = useState<SlabConfigRecord[]>(() => getStoredSlabConfigs());
    const [draftFilters, setDraftFilters] = useState<SlabListFilters>(emptyFilters);
    const [appliedFilters, setAppliedFilters] = useState<SlabListFilters>(emptyFilters);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const updateDraftFilter = <K extends keyof SlabListFilters>(key: K, value: SlabListFilters[K]) => {
        setDraftFilters((prev) => ({ ...prev, [key]: value }));
    };

    const applyFilters = () => {
        setAppliedFilters(draftFilters);
        setPageIndex(0);
    };

    // Handle Clear Filters
    const handleClearFilters = () => {
        setDraftFilters(emptyFilters);
        setAppliedFilters(emptyFilters);
        setPageIndex(0);
    };

    const hasActiveFilters =
        Object.values(draftFilters).some((val) => val.trim() !== "") ||
        Object.values(appliedFilters).some((val) => val.trim() !== "");

    const confirmDelete = useCallback((id: string) => {
        showAlert({
            title: "Confirm Delete",
            description: "Are you sure you want to delete this record? This action cannot be undone.",
            variant: "danger",
            confirmation: true,
            buttonText: "Delete",
        }).then((result) => {
            if (result.isConfirmed) {
                setData((prev) => {
                    const next = prev.filter((item) => item.id !== id);
                    saveStoredSlabConfigs(next);
                    return next;
                });
                showAlert({
                    title: "Deleted",
                    description: "Record deleted successfully.",
                    variant: "success",
                });
            }
        });
    }, [showAlert]);

    // Filtered data based on applied search and drop-downs
    const filteredData = useMemo(() => {
        return data.filter((item) => {
            // Grade filter
            if (appliedFilters.grade && appliedFilters.grade !== "all" && item.grade.toLowerCase() !== appliedFilters.grade.toLowerCase()) {
                return false;
            }

            // Status filter
            if (appliedFilters.status && appliedFilters.status !== "all" && item.status.toLowerCase() !== appliedFilters.status.toLowerCase()) {
                return false;
            }

            // Search filter
            const searchTerm = appliedFilters.search.trim().toLowerCase();
            if (searchTerm) {
                const matchesSearch =
                    item.grade.toLowerCase().includes(searchTerm) ||
                    item.designation.toLowerCase().includes(searchTerm);
                if (!matchesSearch) return false;
            }

            return true;
        });
    }, [data, appliedFilters]);

    // Columns Definition
    const columns = useMemo<ColumnDef<SlabConfigRecord>[]>(
        () => [
            {
                accessorKey: "grade",
                header: "Grade",
            },
            {
                accessorKey: "designation",
                header: "Designation",
            },
            {
                accessorKey: "effectiveDate",
                header: "Effective Date",
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: (info) => {
                    const status = info.getValue() as string;
                    const variants: Record<string, string> = {
                        'Active': 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-green-200 dark:border-green-500/30',
                        'Inactive': 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 border-red-200 dark:border-red-500/30',
                    };
                    return (
                        <Badge variant="outline" className={`${variants[status] || ""} border font-bold text-[10px]`}>
                            {status}
                        </Badge>
                    );
                }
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
                                navigate(`/grade-designation/slab-salary/view/${row.original.id}`, {
                                    state: { slabConfig: row.original, mode: "view" },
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
                                navigate(`/grade-designation/slab-salary/edit/${row.original.id}`, {
                                    state: { slabConfig: row.original, mode: "edit" },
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
                            onClick={(e) => {
                                e.stopPropagation();
                                confirmDelete(row.original.id);
                            }}
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                )
            }
        ],
        [confirmDelete, navigate]
    );

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: filteredData,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        state: {
            pagination: {
                pageIndex,
                pageSize,
            },
        },
        onPaginationChange: (updater) => {
            if (typeof updater === 'function') {
                const nextState = updater({ pageIndex, pageSize });
                setPageIndex(nextState.pageIndex);
                setPageSize(nextState.pageSize);
            }
        },
    });

    return (
        <div className="flex flex-col gap-4">

            {/* 1. Header Area */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/master")}>
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white" />
                    <div className="flex flex-col">
                        <h1 className="text-xl md:text-2xl font-bold text-[#202C4B] dark:text-white flex items-center gap-2">
                            Grade / Designation wise slab list
                        </h1>
                    </div>
                </div>
                <div className="flex flex-1 justify-end gap-2 ml-2">
                    <Button
                        className="px-4 py-2 rounded-sm text-white text-sm font-medium bg-theme hover:bg-theme/90"
                        onClick={() => navigate("/grade-designation/slab-salary/add")}
                    >
                        <Plus className="w-3.5 h-3.5 mr-2" />Add New Slab
                    </Button>
                </div>
            </div>

            {/* 2. Table and Filters Panel - Probation Style */}
            <Card className="p-4 gap-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
                <div className="flex items-center justify-between flex-wrap border-b dark:border-gray-700 gap-4 pb-4">
                    <div className="text-lg font-semibold">Slab List</div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 flex-wrap">
                        {/* Search Designation */}
                        <div className="relative">
                            <Input
                                placeholder="Search Designation"
                                value={draftFilters.search}
                                onChange={(e) => updateDraftFilter("search", e.target.value)}
                                className=""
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

                        {/* Grade Dropdown Filter */}
                        <Select value={draftFilters.grade} onValueChange={(val) => updateDraftFilter("grade", val)}>
                            <SelectTrigger className="w-35 rounded-lg shadow-none">
                                <SelectValue placeholder="Grade" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Grades</SelectItem>
                                <SelectItem value="Officer">Officer</SelectItem>
                                <SelectItem value="Manager">Manager</SelectItem>
                                <SelectItem value="Executive">Executive</SelectItem>
                                <SelectItem value="Staff">Staff</SelectItem>
                                <SelectItem value="Trainee">Trainee</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Status Dropdown Filter */}
                        <Select value={draftFilters.status} onValueChange={(val) => updateDraftFilter("status", val)}>
                            <SelectTrigger className="w-35 rounded-lg shadow-none">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="Inactive">Inactive</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* Apply Filters Button */}
                        <Button
                            type="button"
                            onClick={applyFilters}
                            className="gap-2 bg-theme text-white dark:bg-theme dark:text-white cursor-pointer"
                        >
                            Filters
                        </Button>

                        {/* Clear Filters Button */}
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

                    {/* Rows Per Page */}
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
