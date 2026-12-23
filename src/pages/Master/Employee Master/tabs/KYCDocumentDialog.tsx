import { useEffect, useState, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Check, Upload, Download } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

const DOC_TYPE_OPTIONS = ["Aadhaar Card", "PAN Card", "Passport", "Driving License", "Voter ID", "Bank Passbook", "Other"];
const STATUS_OPTIONS = ["Pending", "Verified", "Rejected", "Expired"];

export interface KYCDocument {
    id: string;
    docDate: string;
    docType: string;
    expDate: string;
    documentNo: string;
    fileName: string;
    fileUrl: string;
    status: string;
    reasonForChange: string;
    remarks: string;
}

interface KYCDocumentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    documents: KYCDocument[];
    onSave: (documents: KYCDocument[]) => void;
}

export function KYCDocumentDialog({ open, onOpenChange, documents, onSave }: KYCDocumentDialogProps) {
    const [draftDocuments, setDraftDocuments] = useState<KYCDocument[]>(documents);
    const [editingRowIds, setEditingRowIds] = useState<Record<string, boolean>>({});
    const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

    useEffect(() => {
        if (open) {
            setDraftDocuments(documents);
            setEditingRowIds(
                documents.reduce((acc, doc) => {
                    acc[doc.id] = false;
                    return acc;
                }, {} as Record<string, boolean>)
            );
        }
    }, [open, documents]);

    const updateField = (id: string, field: keyof Omit<KYCDocument, "id">, value: string) => {
        setDraftDocuments((prev) =>
            prev.map((doc) => (doc.id === id ? { ...doc, [field]: value } : doc))
        );
    };

    const handleFileImport = (id: string, file?: File) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const result = typeof reader.result === "string" ? reader.result : "";
            setDraftDocuments((prev) =>
                prev.map((doc) =>
                    doc.id === id ? { ...doc, fileName: file.name, fileUrl: result } : doc
                )
            );
        };
        reader.readAsDataURL(file);
    };

    const handleDownload = (doc: KYCDocument) => {
        if (!doc.fileUrl) return;
        const link = document.createElement("a");
        link.href = doc.fileUrl;
        link.download = doc.fileName || "kyc-document";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const toggleEdit = (id: string) => {
        setEditingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const deleteDocument = (id: string) => {
        setDraftDocuments((prev) => prev.filter((doc) => doc.id !== id));
        setEditingRowIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const addNewDocument = () => {
        const nextDoc: KYCDocument = {
            id: `new-${Date.now()}`,
            docDate: "",
            docType: "Aadhaar Card",
            expDate: "",
            documentNo: "",
            fileName: "",
            fileUrl: "",
            status: "Pending",
            reasonForChange: "",
            remarks: "",
        };

        setDraftDocuments((prev) => [...prev, nextDoc]);
        setEditingRowIds((prev) => ({ ...prev, [nextDoc.id]: true }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftDocuments);
    };

    const columns = useMemo<ColumnDef<KYCDocument>[]>(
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
                accessorKey: "docDate",
                header: () => (
                    <span>
                        Doc. Date<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.docDate}
                            onChange={(value) => updateField(row.original.id, "docDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "docType",
                header: () => (
                    <span>
                        Doc. Type<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Select
                            value={row.original.docType}
                            onValueChange={(value) => updateField(row.original.id, "docType", value)}
                            disabled={!isEditing}
                        >
                            <SelectTrigger size="default" className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg shadow-none disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[150px]">
                                <SelectValue placeholder="Doc. Type" />
                            </SelectTrigger>
                            <SelectContent>
                                {DOC_TYPE_OPTIONS.map((option) => (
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
                accessorKey: "expDate",
                header: "Exp. Date",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.expDate}
                            onChange={(value) => updateField(row.original.id, "expDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "documentNo",
                header: () => (
                    <span>
                        Document No<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.documentNo}
                            onChange={(e) => updateField(row.original.id, "documentNo", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Document No"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium uppercase min-w-[150px]"
                        />
                    );
                },
            },
            {
                id: "import",
                header: "Import",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <div className="flex items-center gap-2 min-w-[130px]">
                            <input
                                ref={(el) => {
                                    fileInputRefs.current[row.original.id] = el;
                                }}
                                type="file"
                                className="hidden"
                                onChange={(e) => {
                                    handleFileImport(row.original.id, e.target.files?.[0]);
                                    e.target.value = "";
                                }}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!isEditing}
                                onClick={() => fileInputRefs.current[row.original.id]?.click()}
                                className="h-9 px-3 rounded-lg gap-1.5 w-full justify-start overflow-hidden"
                            >
                                <Upload className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate text-xs">
                                    {row.original.fileName || "Import"}
                                </span>
                            </Button>
                        </div>
                    );
                },
            },
            {
                id: "download",
                header: "Download",
                cell: ({ row }) => (
                    <div className="flex items-center justify-center">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            disabled={!row.original.fileUrl}
                            onClick={() => handleDownload(row.original)}
                            className="h-9 w-9 rounded-lg text-theme hover:text-theme"
                        >
                            <Download className="h-4 w-4" />
                        </Button>
                    </div>
                ),
            },
            {
                accessorKey: "status",
                header: "Status",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Select
                            value={row.original.status}
                            onValueChange={(value) => updateField(row.original.id, "status", value)}
                            disabled={!isEditing}
                        >
                            <SelectTrigger size="default" className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg shadow-none disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[120px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                {STATUS_OPTIONS.map((option) => (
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
                accessorKey: "reasonForChange",
                header: "Reason For Change",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.reasonForChange}
                            onChange={(e) => updateField(row.original.id, "reasonForChange", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Reason for change"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[160px]"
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
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[150px]"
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
                                onClick={() => deleteDocument(row.original.id)}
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
        data: draftDocuments,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-6xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-4">
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">KYC Document</DialogTitle>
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
                                    <p className="text-sm text-gray-500 dark:text-gray-400">No KYC documents added yet.</p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={addNewDocument}
                                        className="text-theme font-semibold mt-1 hover:text-theme/80"
                                    >
                                        Add your first document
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
                        onClick={addNewDocument}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4 stroke-[3px]" />
                        Add New Document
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
