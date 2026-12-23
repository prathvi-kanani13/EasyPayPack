import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/DataTable";
import Pagination from "@/components/Pagination";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import {
    ArrowLeft,
    Eye,
    Edit2,
    Search,
    Plus,
    Wallet,
    ArrowDownToLine,
    Shield,
    MinusCircle,
    Trash2,
    X,
} from "lucide-react";
import { useAlert } from "@/context/AlertContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    type SalaryHeadCategory,
    type SalaryHeadRecord,
    getStoredSalaryHeads,
    saveStoredSalaryHeads,
} from "./salaryHeadStore";

export default function SalaryHeadMaster() {
    const navigate = useNavigate();
    const { showAlert } = useAlert();
    const [data, setData] = useState<SalaryHeadRecord[]>(() => getStoredSalaryHeads());
    const [activeTab, setActiveTab] = useState<"All" | "Earnings" | "Deductions" | "Statutory" | "Inactive">("All");
    const [search, setSearch] = useState("");
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(5);

    const allCount = useMemo(() => data.length, [data]);
    const earningsCount = useMemo(
        () => data.filter((item) => item.category === "Earnings" && item.status === "Active").length,
        [data]
    );
    const deductionsCount = useMemo(
        () => data.filter((item) => item.category === "Deductions" && item.status === "Active").length,
        [data]
    );
    const statutoryCount = useMemo(
        () => data.filter((item) => item.category === "Statutory" && item.status === "Active").length,
        [data]
    );
    const inactiveCount = useMemo(
        () => data.filter((item) => item.status === "Inactive").length,
        [data]
    );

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
                    saveStoredSalaryHeads(next);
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

    const filteredData = useMemo(() => {
        return data.filter((item) => {
            if (activeTab === "Inactive") {
                if (item.status !== "Inactive") return false;
            } else if (activeTab !== "All") {
                if (item.category !== activeTab || item.status !== "Active") return false;
            }

            if (search.trim()) {
                const query = search.toLowerCase();
                return (
                    item.name.toLowerCase().includes(query) ||
                    item.code.toLowerCase().includes(query) ||
                    item.shortName.toLowerCase().includes(query)
                );
            }

            return true;
        });
    }, [activeTab, data, search]);

    const sortedData = useMemo(() => {
        return [...filteredData].sort((a, b) => a.displayOrder - b.displayOrder);
    }, [filteredData]);

    const totalPages = useMemo(() => Math.ceil(sortedData.length / pageSize), [sortedData.length, pageSize]);

    useEffect(() => {
        if (pageIndex >= totalPages && totalPages > 0) {
            setPageIndex(totalPages - 1);
        }
    }, [pageIndex, totalPages]);

    const paginatedData = useMemo(() => {
        const start = pageIndex * pageSize;
        return sortedData.slice(start, start + pageSize);
    }, [sortedData, pageIndex, pageSize]);

    const columns = useMemo<ColumnDef<SalaryHeadRecord>[]>(
        () => [
            {
                id: "sr",
                header: "Sr. No.",
                cell: ({ row }) => row.index + 1 + pageIndex * pageSize,
            },
            {
                accessorKey: "name",
                header: "Salary Head Name",
            },
            {
                accessorKey: "group",
                header: "Group",
            },
            {
                accessorKey: "code",
                header: "Code",
            },
            {
                accessorKey: "category",
                header: "Type",
                cell: ({ getValue }) => {
                    const category = getValue() as SalaryHeadCategory;
                    const variants: Record<string, string> = {
                        Earnings: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-green-200 dark:border-green-500/30",
                        Deductions: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 border-red-200 dark:border-red-500/30",
                        Statutory: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400 border-purple-200 dark:border-purple-500/30",
                    };
                    return (
                        <Badge variant="outline" className={`${variants[category] || ""} border font-bold text-[10px]`}>
                            {category}
                        </Badge>
                    );
                },
            },
            {
                accessorKey: "displayOrder",
                header: "Display Order",
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ getValue }) => {
                    const status = getValue() as "Active" | "Inactive";
                    const variants: Record<string, string> = {
                        Active: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-green-200 dark:border-green-500/30",
                        Inactive: "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-400 border-slate-200 dark:border-slate-500/30",
                    };
                    return (
                        <Badge variant="outline" className={`${variants[status] || ""} border font-bold text-[10px]`}>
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
                            className="h-8 w-8 text-slate-500 hover:text-theme hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/salary-head/view/${row.original.id}`, {
                                    state: { salaryHead: row.original, mode: "view" },
                                });
                            }}
                            title="View Details"
                        >
                            <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-yellow-600 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950/20 rounded-md cursor-pointer"
                            onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/salary-head/edit/${row.original.id}`, {
                                    state: { salaryHead: row.original, mode: "edit" },
                                });
                            }}
                            title="Edit"
                        >
                            <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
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
                ),
            },
        ],
        [confirmDelete, navigate, pageIndex, pageSize]
    );

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: paginatedData,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/master")}>
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white" />
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-bold text-[#202C4B] dark:text-white">Salary Head Master</h1>
                    </div>
                </div>

                <div className="flex items-center gap-3 md:self-end">
                    <Button
                        onClick={() => navigate("/salary-head/add")}
                        size="sm"
                        className="h-9 px-4 bg-theme hover:bg-theme/90 text-white gap-1.5 rounded-lg shadow-sm"
                    >
                        <Plus className="w-4 h-4" />
                        Create Salary Head
                    </Button>
                </div>
            </div>

            {/* Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    {
                        title: "Earnings",
                        count: earningsCount,
                        badgeClass: "bg-[#ECFDF5] text-[#10B981] dark:bg-emerald-950/40 dark:text-emerald-400",
                        cardClass: "bg-[#F4FDF9] dark:bg-emerald-950/10 border-[#D1FAE5] dark:border-emerald-900/20",
                    },
                    {
                        title: "Deductions",
                        count: deductionsCount,
                        badgeClass: "bg-[#FDF2F2] text-[#EF4444] dark:bg-red-950/40 dark:text-red-400",
                        cardClass: "bg-[#FDF8F8] dark:bg-red-950/10 border-[#FDE8E8] dark:border-red-900/20",
                    },
                    {
                        title: "Statutory",
                        count: statutoryCount,
                        badgeClass: "bg-[#F5F3FF] text-[#8B5CF6] dark:bg-purple-950/40 dark:text-purple-400",
                        cardClass: "bg-[#FAF9FF] dark:bg-purple-950/10 border-[#EDE9FE] dark:border-purple-900/20",
                    },
                    {
                        title: "Inactive",
                        count: inactiveCount,
                        badgeClass: "bg-[#F1F5F9] text-[#64748B] dark:bg-slate-800 dark:text-slate-400",
                        cardClass: "bg-[#F8FAFC] dark:bg-slate-900/10 border-[#E2E8F0] dark:border-slate-800/40",
                    },
                ].map((card) => {
                    const Icon =
                        card.title === "Earnings"
                            ? Wallet
                            : card.title === "Deductions"
                                ? ArrowDownToLine
                                : card.title === "Statutory"
                                    ? Shield
                                    : MinusCircle;
                    return (
                        <Card key={card.title} className={`flex flex-row items-center gap-4 p-5 ${card.cardClass} border rounded-sm shadow-none`}>
                            <div className={`flex items-center justify-center w-14 h-14 ${card.badgeClass} rounded-xl shrink-0`}>
                                <Icon className="w-6 h-6" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[13px] font-bold text-[#3B4A6F] dark:text-slate-300">{card.title}</span>
                                <span className="text-2xl font-extrabold text-[#1A253C] dark:text-white mt-1">
                                    {card.count}
                                </span>
                                <span className="text-xs text-[#8F9BBA] dark:text-slate-400 mt-0.5">Heads</span>
                            </div>
                        </Card>
                    );
                })}
            </div>

            <div className="flex flex-col gap-4">
                <Card className="bg-white dark:bg-background border dark:border-gray-700 shadow-sm overflow-hidden rounded-sm p-4">
                    <div className="pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b dark:border-slate-800">
                        <Tabs
                            value={activeTab}
                            onValueChange={(value) => {
                                setActiveTab(value as typeof activeTab);
                                setPageIndex(0);
                            }}
                            className="w-fit"
                        >
                            <TabsList className="bg-slate-100 dark:bg-gray-800 p-1 rounded-sm gap-0 flex flex-wrap h-auto">
                                {(["All", "Earnings", "Deductions", "Statutory", "Inactive"] as const).map((tab) => (
                                    <TabsTrigger
                                        key={tab}
                                        value={tab}
                                        className="px-4 py-2 text-xs font-semibold rounded-sm data-[state=active]:bg-theme! data-[state=active]:text-white! data-[state=active]:shadow-sm border-none bg-transparent cursor-pointer"
                                    >
                                        {tab} ({tab === "All" ? allCount : tab === "Inactive" ? inactiveCount : tab === "Earnings" ? earningsCount : tab === "Deductions" ? deductionsCount : statutoryCount})
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                        </Tabs>

                        <div className="flex flex-wrap items-center gap-3 lg:flex-1 lg:justify-end">
                            {/* Row Per Page Selector */}
                            <div className="flex items-center gap-2 mr-2">
                                <div className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">Row Per Page</div>
                                <Select
                                    value={pageSize.toString()}
                                    onValueChange={(val) => {
                                        setPageSize(Number(val));
                                        setPageIndex(0);
                                    }}
                                >
                                    <SelectTrigger size="default" className="w-20 h-9 rounded-lg shadow-none border-slate-200 dark:border-gray-700 bg-transparent">
                                        <SelectValue placeholder={pageSize.toString()} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="5" className="cursor-pointer">5</SelectItem>
                                        <SelectItem value="10" className="cursor-pointer">10</SelectItem>
                                        <SelectItem value="20" className="cursor-pointer">20</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Search Input */}
                            <div className="relative w-full max-w-[280px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                                <Input
                                    placeholder="Search Salary Head by name or code..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPageIndex(0);
                                    }}
                                    className="pl-9 pr-8 h-9 text-xs rounded-xl border-slate-200 dark:border-slate-750 focus:ring-1 focus:ring-theme bg-transparent dark:bg-background"
                                />
                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch("");
                                            setPageIndex(0);
                                        }}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer transition-colors"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-4">
                        <DataTable table={table} isLoading={false} columnCount={columns.length} errorMessage="No matching salary heads found." />
                    </div>

                    <div className="mt-4">
                        <Pagination pageIndex={pageIndex} setPageIndex={setPageIndex} isNextDisabled={pageIndex >= totalPages - 1 || totalPages === 0} />
                    </div>
                </Card>
            </div>
        </div>
    );
}
