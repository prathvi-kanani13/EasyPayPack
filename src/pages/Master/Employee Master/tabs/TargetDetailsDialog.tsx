import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

export interface TargetDetail {
    id: string;
    active: boolean;
    fromDate: string;
    toDate: string;
    targetAmount: string;
    achievedAmount: string;
}

interface TargetDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    targets: TargetDetail[];
    onSave: (targets: TargetDetail[]) => void;
}

export function TargetDetailsDialog({ open, onOpenChange, targets, onSave }: TargetDetailsDialogProps) {
    const [draftTargets, setDraftTargets] = useState<TargetDetail[]>(targets);
    const [editingRowIds, setEditingRowIds] = useState<Record<string, boolean>>({});

    useEffect(() => {
        if (open) {
            setDraftTargets(targets);
            setEditingRowIds(
                targets.reduce((acc, item) => {
                    acc[item.id] = false;
                    return acc;
                }, {} as Record<string, boolean>)
            );
        }
    }, [open, targets]);

    const updateField = <K extends keyof Omit<TargetDetail, "id">>(
        id: string,
        field: K,
        value: TargetDetail[K]
    ) => {
        setDraftTargets((prev) =>
            prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
        );
    };

    const toggleEdit = (id: string) => {
        setEditingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const deleteTarget = (id: string) => {
        setDraftTargets((prev) => prev.filter((item) => item.id !== id));
        setEditingRowIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const addNewTarget = () => {
        const nextTarget: TargetDetail = {
            id: `new-${Date.now()}`,
            active: true,
            fromDate: "",
            toDate: "",
            targetAmount: "0.00",
            achievedAmount: "0.00",
        };

        setDraftTargets((prev) => [...prev, nextTarget]);
        setEditingRowIds((prev) => ({ ...prev, [nextTarget.id]: true }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftTargets);
    };

    const totalTarget = useMemo(
        () => draftTargets.reduce((sum, item) => sum + (parseFloat(item.targetAmount) || 0), 0),
        [draftTargets]
    );

    const totalAchieved = useMemo(
        () => draftTargets.reduce((sum, item) => sum + (parseFloat(item.achievedAmount) || 0), 0),
        [draftTargets]
    );

    const columns = useMemo<ColumnDef<TargetDetail>[]>(
        () => [
            {
                id: "srNo",
                header: () => (
                    <span>
                        Sr. No.<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => (
                    <div className="text-center font-medium text-gray-700 dark:text-gray-300">
                        {row.index + 1}
                    </div>
                ),
            },
            {
                accessorKey: "active",
                header: "Active",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <div className="flex items-center justify-center pt-2">
                            <Checkbox
                                checked={row.original.active}
                                disabled={!isEditing}
                                onCheckedChange={(checked) =>
                                    updateField(row.original.id, "active", Boolean(checked))
                                }
                                className="h-4 w-4 data-[state=checked]:bg-theme data-[state=checked]:border-theme"
                            />
                        </div>
                    );
                },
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
                accessorKey: "targetAmount",
                header: "Target",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            type="number"
                            step="0.01"
                            value={row.original.targetAmount}
                            onChange={(e) => updateField(row.original.id, "targetAmount", e.target.value)}
                            disabled={!isEditing}
                            placeholder="0.00"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium text-right min-w-[120px]"
                        />
                    );
                },
            },
            {
                accessorKey: "achievedAmount",
                header: "Achieved",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            type="number"
                            step="0.01"
                            value={row.original.achievedAmount}
                            onChange={(e) => updateField(row.original.id, "achievedAmount", e.target.value)}
                            disabled={!isEditing}
                            placeholder="0.00"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium text-right min-w-[120px]"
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
                                onClick={() => deleteTarget(row.original.id)}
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
        data: draftTargets,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-5xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-4">
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">Target Details</DialogTitle>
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
                                    <p className="text-sm text-gray-500 dark:text-gray-400">No target details added yet.</p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={addNewTarget}
                                        className="text-theme font-semibold mt-1 hover:text-theme/80"
                                    >
                                        Add your first target
                                    </Button>
                                </div>
                            }
                        />

                        {draftTargets.length > 0 && (
                            <div className="border-t border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/50 px-4 py-3 flex flex-wrap items-center justify-end gap-4">
                                <span className="text-sm font-bold text-gray-700 dark:text-gray-200">Total</span>
                                <div className="flex items-center gap-3">
                                    <div className="min-w-[120px] h-9 px-3 rounded-lg border border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-end text-sm font-semibold text-gray-900 dark:text-white">
                                        {totalTarget.toFixed(2)}
                                    </div>
                                    <div className="min-w-[120px] h-9 px-3 rounded-lg border border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 flex items-center justify-end text-sm font-semibold text-gray-900 dark:text-white">
                                        {totalAchieved.toFixed(2)}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-4 flex justify-between items-center pb-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={addNewTarget}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4 stroke-[3px]" />
                        Add New Target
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
