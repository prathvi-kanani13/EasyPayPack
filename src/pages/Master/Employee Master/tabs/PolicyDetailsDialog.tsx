import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Check } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

export interface PolicyDetail {
    id: string;
    edilNo: string;
    edilPolicyNo: string;
    licNo: string;
    licPolicyNo: string;
    gratuityNo: string;
    gratuityPolicyNo: string;
}

interface PolicyDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    policies: PolicyDetail[];
    onSave: (policies: PolicyDetail[]) => void;
}

const INPUT_CLASS =
    "h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent font-medium min-w-[150px]";

export function PolicyDetailsDialog({ open, onOpenChange, policies, onSave }: PolicyDetailsDialogProps) {
    const [draftPolicies, setDraftPolicies] = useState<PolicyDetail[]>(policies);
    const [editingRowIds, setEditingRowIds] = useState<Record<string, boolean>>({});
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setDraftPolicies(policies);
            setEditingRowIds(
                policies.reduce((acc, item) => {
                    acc[item.id] = false;
                    return acc;
                }, {} as Record<string, boolean>)
            );
        }
    }

    const updateField = useCallback(
        (id: string, field: keyof Omit<PolicyDetail, "id">, value: string) => {
            setDraftPolicies((prev) =>
                prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
            );
        },
        []
    );

    const toggleEdit = useCallback((id: string) => {
        setEditingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
    }, []);

    const deletePolicy = useCallback((id: string) => {
        setDraftPolicies((prev) => prev.filter((item) => item.id !== id));
        setEditingRowIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    }, []);

    const addNewPolicy = () => {
        const nextPolicy: PolicyDetail = {
            id: `policy-${Date.now()}`,
            edilNo: "",
            edilPolicyNo: "",
            licNo: "",
            licPolicyNo: "",
            gratuityNo: "",
            gratuityPolicyNo: "",
        };

        setDraftPolicies((prev) => [...prev, nextPolicy]);
        setEditingRowIds((prev) => ({ ...prev, [nextPolicy.id]: true }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftPolicies);
    };

    const columns = useMemo<ColumnDef<PolicyDetail>[]>(
        () => [
            {
                id: "srNo",
                header: "Sr. No.",
                cell: ({ row }) => (
                    <div className="text-center font-medium text-gray-700 dark:text-gray-300">
                        {row.index + 1}
                    </div>
                ),
            },
            {
                accessorKey: "edilNo",
                header: "EDIL No",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.edilNo}
                            onChange={(e) => updateField(row.original.id, "edilNo", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Enter EDIL No"
                            className={INPUT_CLASS}
                        />
                    );
                },
            },
            {
                accessorKey: "edilPolicyNo",
                header: "EDIL Policy No",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.edilPolicyNo}
                            onChange={(e) => updateField(row.original.id, "edilPolicyNo", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Enter EDIL Policy No"
                            className={INPUT_CLASS}
                        />
                    );
                },
            },
            {
                accessorKey: "licNo",
                header: "LIC No",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.licNo}
                            onChange={(e) => updateField(row.original.id, "licNo", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Enter LIC No"
                            className={INPUT_CLASS}
                        />
                    );
                },
            },
            {
                accessorKey: "licPolicyNo",
                header: "LIC Policy No",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.licPolicyNo}
                            onChange={(e) => updateField(row.original.id, "licPolicyNo", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Enter LIC Policy No"
                            className={INPUT_CLASS}
                        />
                    );
                },
            },
            {
                accessorKey: "gratuityNo",
                header: "Gratuity No",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.gratuityNo}
                            onChange={(e) => updateField(row.original.id, "gratuityNo", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Enter Gratuity No"
                            className={INPUT_CLASS}
                        />
                    );
                },
            },
            {
                accessorKey: "gratuityPolicyNo",
                header: "Gratuity Policy No",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.gratuityPolicyNo}
                            onChange={(e) => updateField(row.original.id, "gratuityPolicyNo", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Enter Gratuity Policy No"
                            className={INPUT_CLASS}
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
                                className={`h-8 w-8 rounded-lg border transition-all ${
                                    isEditing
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
                                onClick={() => deletePolicy(row.original.id)}
                                className="h-8 w-8 rounded-lg text-red-700 hover:text-red-700 transition-all"
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    );
                },
            },
        ],
        [deletePolicy, editingRowIds, toggleEdit, updateField]
    );

    // eslint-disable-next-line react-hooks/incompatible-library
    const table = useReactTable({
        data: draftPolicies,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-6xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-4">
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                            Policy Details
                        </DialogTitle>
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
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        No policy details added yet.
                                    </p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={addNewPolicy}
                                        className="text-theme font-semibold mt-1 hover:text-theme/80"
                                    >
                                        Add your first policy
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
                        onClick={addNewPolicy}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4 stroke-[3px]" />
                        Add New Policy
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
