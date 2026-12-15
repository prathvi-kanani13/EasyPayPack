import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

export interface PromotionDetail {
    id: string;
    fromDate: string;
    toDate: string;
    branch: string;
    designation: string;
    department: string;
}

interface PromotionDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    promotions: PromotionDetail[];
    onSave: (promotions: PromotionDetail[]) => void;
}

export function PromotionDetailsDialog({ open, onOpenChange, promotions, onSave }: PromotionDetailsDialogProps) {
    const [draftPromotions, setDraftPromotions] = useState<PromotionDetail[]>(promotions);
    const [editingRowIds, setEditingRowIds] = useState<Record<string, boolean>>({});
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setDraftPromotions(promotions);
            setEditingRowIds(
                promotions.reduce((acc, item) => {
                    acc[item.id] = false;
                    return acc;
                }, {} as Record<string, boolean>)
            );
        }
    }

    const updateField = (id: string, field: keyof Omit<PromotionDetail, "id">, value: string) => {
        setDraftPromotions((prev) =>
            prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
        );
    };

    const toggleEdit = (id: string) => {
        setEditingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const deletePromotion = (id: string) => {
        setDraftPromotions((prev) => prev.filter((item) => item.id !== id));
        setEditingRowIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const addNewPromotion = () => {
        const nextPromotion: PromotionDetail = {
            id: `new-${Date.now()}`,
            fromDate: "",
            toDate: "",
            branch: "",
            designation: "",
            department: "",
        };

        setDraftPromotions((prev) => [...prev, nextPromotion]);
        setEditingRowIds((prev) => ({ ...prev, [nextPromotion.id]: true }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftPromotions);
    };

    const columns = useMemo<ColumnDef<PromotionDetail>[]>(
        () => [
            {
                id: "srNo",
                header: () => (
                    <span>
                        Sr No.<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => (
                    <div className="text-center font-medium text-gray-700 dark:text-gray-300">
                        {row.index + 1}
                    </div>
                ),
            },
            {
                accessorKey: "fromDate",
                header: () => (
                    <span>
                        From Date<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.fromDate}
                            onChange={(value) => updateField(row.original.id, "fromDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "toDate",
                header: () => (
                    <span>
                        To Date<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.toDate}
                            onChange={(value) => updateField(row.original.id, "toDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "branch",
                header: () => (
                    <span>
                        Branch<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.branch}
                            onChange={(e) => updateField(row.original.id, "branch", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Branch"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[150px]"
                        />
                    );
                },
            },
            {
                accessorKey: "designation",
                header: () => (
                    <span>
                        Designation<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.designation}
                            onChange={(e) => updateField(row.original.id, "designation", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Designation"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[170px]"
                        />
                    );
                },
            },
            {
                accessorKey: "department",
                header: "Department",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.department}
                            onChange={(e) => updateField(row.original.id, "department", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Department"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[160px]"
                        />
                    );
                },
            },
            {
                id: "actions",
                header: "Actions",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <div className="flex items-center justify-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => toggleEdit(row.original.id)}
                                className={`h-8 w-8 rounded-lg border transition-all ${isEditing
                                    ? "border-green-200 bg-green-50 text-green-600 hover:bg-green-100 dark:border-green-900 dark:bg-green-950/30 dark:text-green-400"
                                    : "text-yellow-600 hover:text-yellow-600"
                                    }`}
                            >
                                {isEditing ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => deletePromotion(row.original.id)}
                                className="h-8 w-8 rounded-lg text-red-700 hover:text-red-700 transition-all"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    );
                },
            },
        ],
        [editingRowIds]
    );

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: draftPromotions,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-6xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-4">
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">Promotion Details</DialogTitle>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pr-1">
                    <div className="border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-950 select-none cursor-default [&_input:not(:disabled)]:select-text [&_input:not(:disabled)]:cursor-text">
                        <DataTable
                            table={table}
                            isLoading={false}
                            isError={false}
                            columnCount={columns.length}
                            errorMessage="No Data Found"
                            className="w-full"
                            emptyState={
                                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                                    <p className="text-sm text-gray-500 dark:text-gray-400">No promotion details added yet.</p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={addNewPromotion}
                                        className="text-theme font-semibold mt-1 hover:text-theme/80"
                                    >
                                        Add your first promotion
                                    </Button>
                                </div>
                            }
                        />
                    </div>
                </div>

                <div className="mt-4 flex justify-between items-center pb-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={addNewPromotion}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4 stroke-[3px]" />
                        Add New Promotion
                    </Button>
                </div>

                <DialogFooter className="justify-end gap-2 pt-4 border-t border-gray-100 dark:border-zinc-800">
                    <Button
                        variant="outline"
                        onClick={handleCancel}
                        className="rounded-lg px-4 h-10 font-medium"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSaveChanges}
                        className="bg-theme hover:bg-theme/90 text-white shadow-sm rounded-lg px-5 h-10 font-medium"
                    >
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
