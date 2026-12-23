/* eslint-disable react-hooks/incompatible-library */
import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Edit2, Eye, Plus, Search, Trash2, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePickerInput } from "@/components/DatePickerInput";
import { DataTable } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import { getCoreRowModel, getPaginationRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { useAlert } from "@/context/AlertContext";
import {
    type DAConfig,
    type DAConfigCategoryType,
    type DAIndexRecordType,
    getStoredDAConfigs,
    saveStoredDAConfigs,
} from "./daStore";

type DATableTab = "All" | "DA Index" | "DA Limit";

type DAFilters = {
    effectiveDate: string;
    status: string;
    templateName: string;
};

const emptyFilters: DAFilters = {
    effectiveDate: "",
    status: "",
    templateName: "",
};

export default function DAConfigList() {
    const navigate = useNavigate();
    const { showAlert } = useAlert();

    const [configs, setConfigs] = useState<DAConfig[]>(() => getStoredDAConfigs());
    const [activeTab, setActiveTab] = useState<DATableTab>("All");
    const [draftFilters, setDraftFilters] = useState<DAFilters>(emptyFilters);
    const [appliedFilters, setAppliedFilters] = useState<DAFilters>(emptyFilters);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const tabCounts = useMemo(() => {
        const daIndexWise = configs.filter((c) => c.configCategory === "da-index-wise");
        return {
            All: daIndexWise.length,
            "DA Index": daIndexWise.filter((c) => c.recordType === "DA Index").length,
            "DA Limit": daIndexWise.filter((c) => c.recordType === "DA Limit").length,
        };
    }, [configs]);

    const updateDraftFilter = <K extends keyof DAFilters>(key: K, value: DAFilters[K]) => {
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

    const handleTabChange = (nextTab: DATableTab) => {
        setActiveTab(nextTab);
        setDraftFilters(emptyFilters);
        setAppliedFilters(emptyFilters);
        setPageIndex(0);
    };

    const handleDelete = useCallback(
        async (id: string) => {
            const res = await showAlert({
                title: "Confirm Delete",
                description: "Are you sure you want to delete this DA Configuration? This action cannot be undone.",
                variant: "danger",
                confirmation: true,
                buttonText: "Delete",
            });
            if (res.isConfirmed) {
                setConfigs((prev) => {
                    const next = prev.filter((item) => item.id !== id);
                    saveStoredDAConfigs(next);
                    return next;
                });
                showAlert({
                    title: "Deleted",
                    description: "DA Configuration deleted successfully.",
                    variant: "success",
                });
            }
        },
        [showAlert]
    );

    const filteredData = useMemo(() => {
        return configs.filter((item) => {
            if (item.configCategory !== "da-index-wise") {
                return false;
            }

            if (activeTab !== "All" && item.recordType !== activeTab) {
                return false;
            }

            if (appliedFilters.effectiveDate && item.effectiveDate !== appliedFilters.effectiveDate) {
                return false;
            }

            const statusLabel = item.active ? "Active" : "Inactive";
            if (appliedFilters.status && appliedFilters.status !== "all" && statusLabel !== appliedFilters.status) {
                return false;
            }

            const term = appliedFilters.templateName.trim().toLowerCase();
            if (term && !item.templateName.toLowerCase().includes(term)) {
                return false;
            }

            return true;
        });
    }, [configs, activeTab, appliedFilters]);

    const columns = useMemo<ColumnDef<DAConfig>[]>(() => {
        const baseColumns: ColumnDef<DAConfig>[] = [
            {
                id: "srNo",
                header: "Sr. No.",
                cell: ({ row }) => row.index + 1 + pageIndex * pageSize,
            },
            {
                accessorKey: "templateName",
                header: "Template Name",
            },
            {
                accessorKey: "effectiveDate",
                header: "Effective Date",
            },
        ];

        baseColumns.push({
            accessorKey: "recordType",
            header: "Type",
            cell: ({ row }) => {
                const type = row.original.recordType;
                return (
                    <Badge
                        variant="outline"
                        className={`${type === "DA Index"
                            ? "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 border-sky-200 dark:border-sky-500/30"
                            : "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30"
                            } font-bold text-[10px]`}
                    >
                        {type}
                    </Badge>
                );
            },
        });

        baseColumns.push(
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
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-500 hover:text-theme hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/da/view/${row.original.id}`, {
                                    state: { config: row.original, mode: "view" },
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
                                navigate(`/da/edit/${row.original.id}`, {
                                    state: { config: row.original, mode: "edit" },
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
                                handleDelete(row.original.id);
                            }}
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                ),
            }
        );

        return baseColumns;
    }, [handleDelete, navigate, pageIndex, pageSize]);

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

    const addConfigCategory: DAConfigCategoryType = "da-index-wise";
    const addRecordType: DAIndexRecordType = activeTab === "DA Limit" ? "DA Limit" : "DA Index";

    return (
        <div className="flex flex-col gap-4">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/master")}>
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white" />
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold text-[#202C4B] dark:text-white">DA Master</h1>
                    </div>
                </div>
            </div>

            {/* Table Card with SalaryHeadMaster-style Table Switch */}
            <Card className="bg-white dark:bg-background border dark:border-gray-700 shadow-sm overflow-hidden rounded-sm p-4 gap-4">
                <div className="pb-4 border-b dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                    <Tabs
                        value={activeTab}
                        onValueChange={(value) => handleTabChange(value as DATableTab)}
                        className="w-fit"
                    >
                        <TabsList className="bg-slate-100 dark:bg-gray-800 p-1 rounded-sm gap-0 flex flex-wrap h-auto">
                            {(["All", "DA Index", "DA Limit"] as const).map((tab) => (
                                <TabsTrigger
                                    key={tab}
                                    value={tab}
                                    className="px-4 py-2 text-xs font-semibold rounded-sm data-[state=active]:bg-theme! data-[state=active]:text-white! data-[state=active]:shadow-sm border-none bg-transparent cursor-pointer"
                                >
                                    {tab} ({tabCounts[tab]})
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </Tabs>

                    {activeTab !== "All" && (
                        <Button
                            className="px-4 py-2 rounded-sm text-white text-sm font-medium bg-theme hover:bg-theme/90 cursor-pointer"
                            onClick={() =>
                                navigate("/da/add", {
                                    state: {
                                        configCategory: addConfigCategory,
                                        recordType: addRecordType,
                                    },
                                })
                            }
                        >
                            <Plus /> {activeTab}
                        </Button>
                    )}
                </div>

                {/* Filters Toolbar Below Switch Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 flex-wrap">
                        <DatePickerInput
                            value={draftFilters.effectiveDate}
                            onChange={(val) => updateDraftFilter("effectiveDate", val)}
                            placeholder="Effective Date"
                        />

                        <Select value={draftFilters.status} onValueChange={(val) => updateDraftFilter("status", val)}>
                            <SelectTrigger size="default" className="w-36 h-9 rounded-lg shadow-none">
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
                                placeholder="Search Template Name"
                                value={draftFilters.templateName}
                                onChange={(e) => updateDraftFilter("templateName", e.target.value)}
                                className="pl-9 pr-8 h-9 text-xs"
                            />
                            {draftFilters.templateName && (
                                <button
                                    type="button"
                                    onClick={() => updateDraftFilter("templateName", "")}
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
                                className="h-9 px-4 gap-2 cursor-pointer hover:text-red-600 hover:border-red-300 hover:bg-red-50 dark:hover:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950/20 transition-colors"
                            >
                                Clear
                            </Button>
                        )}
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                        <div className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">Row Per Page</div>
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
            </Card>
        </div>
    );
}
