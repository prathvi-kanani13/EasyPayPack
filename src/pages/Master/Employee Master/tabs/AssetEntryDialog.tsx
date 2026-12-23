import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

const ASSET_STATUS_OPTIONS = ["In Use", "Received", "Received With Damage"];

export interface AssetEntry {
    id: string;
    status: string;
    assetName: string;
    issueDate: string;
    receiveDate: string;
    remarks: string;
}

interface AssetEntryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    assets: AssetEntry[];
    onSave: (assets: AssetEntry[]) => void;
}

export function AssetEntryDialog({ open, onOpenChange, assets, onSave }: AssetEntryDialogProps) {
    const [draftAssets, setDraftAssets] = useState<AssetEntry[]>(assets);
    const [editingRowIds, setEditingRowIds] = useState<Record<string, boolean>>({});
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setDraftAssets(assets);
            setEditingRowIds(
                assets.reduce((acc, item) => {
                    acc[item.id] = false;
                    return acc;
                }, {} as Record<string, boolean>)
            );
        }
    }

    const updateField = (id: string, field: keyof Omit<AssetEntry, "id">, value: string) => {
        setDraftAssets((prev) =>
            prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
        );
    };

    const toggleEdit = (id: string) => {
        setEditingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const deleteAsset = (id: string) => {
        setDraftAssets((prev) => prev.filter((item) => item.id !== id));
        setEditingRowIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const addNewAsset = () => {
        const nextAsset: AssetEntry = {
            id: `new-${Date.now()}`,
            status: "In Use",
            assetName: "",
            issueDate: "",
            receiveDate: "",
            remarks: "",
        };

        setDraftAssets((prev) => [...prev, nextAsset]);
        setEditingRowIds((prev) => ({ ...prev, [nextAsset.id]: true }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftAssets);
    };

    const columns = useMemo<ColumnDef<AssetEntry>[]>(
        () => [
            {
                id: "srNo",
                header: () => (
                    <span>
                        Sr No<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => (
                    <div className="text-center font-medium text-gray-700 dark:text-gray-300">
                        {row.index + 1}
                    </div>
                ),
            },
            {
                accessorKey: "status",
                header: () => (
                    <span>
                        Status<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Select
                            value={row.original.status}
                            onValueChange={(value) => updateField(row.original.id, "status", value)}
                            disabled={!isEditing}
                        >
                            <SelectTrigger size="default" className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg shadow-none disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[160px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                {ASSET_STATUS_OPTIONS.map((option) => (
                                    <SelectItem key={option} value={option}>
                                        {option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    );
                },
            },
            {
                accessorKey: "assetName",
                header: () => (
                    <span>
                        Asset Name<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.assetName}
                            onChange={(e) => updateField(row.original.id, "assetName", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Asset Name"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[180px]"
                        />
                    );
                },
            },
            {
                accessorKey: "issueDate",
                header: () => (
                    <span>
                        Issue Date<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.issueDate}
                            onChange={(value) => updateField(row.original.id, "issueDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "receiveDate",
                header: "Receive Date",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.receiveDate}
                            onChange={(value) => updateField(row.original.id, "receiveDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "remarks",
                header: "Remarks",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.remarks}
                            onChange={(e) => updateField(row.original.id, "remarks", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Remarks"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[180px]"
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
                                onClick={() => deleteAsset(row.original.id)}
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
        data: draftAssets,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-6xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-4">
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">Asset Entry</DialogTitle>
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
                                    <p className="text-sm text-gray-500 dark:text-gray-400">No asset entries added yet.</p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={addNewAsset}
                                        className="text-theme font-semibold mt-1 hover:text-theme/80"
                                    >
                                        Add your first asset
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
                        onClick={addNewAsset}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4 stroke-[3px]" />
                        Add New Asset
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
