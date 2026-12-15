import { useEffect, useState, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Check, Upload, Download } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

export interface ExamDetail {
    id: string;
    examName: string;
    stream: string;
    passingYear: string;
    universityBoard: string;
    location: string;
    examClass: string;
    achieved: string;
    fileName: string;
    fileUrl: string;
}

interface ExamDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    exams: ExamDetail[];
    onSave: (exams: ExamDetail[]) => void;
}

export function ExamDetailsDialog({ open, onOpenChange, exams, onSave }: ExamDetailsDialogProps) {
    const [draftExams, setDraftExams] = useState<ExamDetail[]>(exams);
    const [editingRowIds, setEditingRowIds] = useState<Record<string, boolean>>({});
    const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

    useEffect(() => {
        if (open) {
            setDraftExams(exams);
            setEditingRowIds(
                exams.reduce((acc, item) => {
                    acc[item.id] = false;
                    return acc;
                }, {} as Record<string, boolean>)
            );
        }
    }, [open, exams]);

    const updateField = (id: string, field: keyof Omit<ExamDetail, "id">, value: string) => {
        setDraftExams((prev) =>
            prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
        );
    };

    const handleFileUpload = (id: string, file?: File) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const result = typeof reader.result === "string" ? reader.result : "";
            setDraftExams((prev) =>
                prev.map((item) =>
                    item.id === id ? { ...item, fileName: file.name, fileUrl: result } : item
                )
            );
        };
        reader.readAsDataURL(file);
    };

    const handleDownload = (exam: ExamDetail) => {
        if (!exam.fileUrl) return;
        const link = document.createElement("a");
        link.href = exam.fileUrl;
        link.download = exam.fileName || "exam-certificate";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const toggleEdit = (id: string) => {
        setEditingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const deleteExam = (id: string) => {
        setDraftExams((prev) => prev.filter((item) => item.id !== id));
        setEditingRowIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const addNewExam = () => {
        const nextExam: ExamDetail = {
            id: `new-${Date.now()}`,
            examName: "",
            stream: "",
            passingYear: "",
            universityBoard: "",
            location: "",
            examClass: "",
            achieved: "",
            fileName: "",
            fileUrl: "",
        };

        setDraftExams((prev) => [...prev, nextExam]);
        setEditingRowIds((prev) => ({ ...prev, [nextExam.id]: true }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftExams);
    };

    const columns = useMemo<ColumnDef<ExamDetail>[]>(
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
                accessorKey: "examName",
                header: () => (
                    <span>
                        Exam Name<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.examName}
                            onChange={(e) => updateField(row.original.id, "examName", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Exam Name"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[160px]"
                        />
                    );
                },
            },
            {
                accessorKey: "stream",
                header: "Stream",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.stream}
                            onChange={(e) => updateField(row.original.id, "stream", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Stream"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[140px]"
                        />
                    );
                },
            },
            {
                accessorKey: "passingYear",
                header: () => (
                    <span>
                        Passing Year<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.passingYear}
                            onChange={(e) => updateField(row.original.id, "passingYear", e.target.value)}
                            disabled={!isEditing}
                            placeholder="YYYY"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium text-center min-w-[110px]"
                        />
                    );
                },
            },
            {
                accessorKey: "universityBoard",
                header: () => (
                    <span>
                        University / College / Board<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.universityBoard}
                            onChange={(e) => updateField(row.original.id, "universityBoard", e.target.value)}
                            disabled={!isEditing}
                            placeholder="University / College / Board"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[200px]"
                        />
                    );
                },
            },
            {
                accessorKey: "location",
                header: "Location",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.location}
                            onChange={(e) => updateField(row.original.id, "location", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Location"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[140px]"
                        />
                    );
                },
            },
            {
                accessorKey: "examClass",
                header: "Class",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.examClass}
                            onChange={(e) => updateField(row.original.id, "examClass", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Class"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "achieved",
                header: "Achieved",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.achieved}
                            onChange={(e) => updateField(row.original.id, "achieved", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Percentage / CGPA"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[130px]"
                        />
                    );
                },
            },
            {
                id: "upload",
                header: "Upload",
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
                                    handleFileUpload(row.original.id, e.target.files?.[0]);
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
                                    {row.original.fileName || "Upload"}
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
                                onClick={() => deleteExam(row.original.id)}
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
        data: draftExams,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-6xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-4">
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">Exam Details</DialogTitle>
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
                                    <p className="text-sm text-gray-500 dark:text-gray-400">No exam details added yet.</p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={addNewExam}
                                        className="text-theme font-semibold mt-1 hover:text-theme/80"
                                    >
                                        Add your first exam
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
                        onClick={addNewExam}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4 stroke-[3px]" />
                        Add New Exam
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
