import { useEffect, useState, useMemo, useRef } from "react";
import { parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Check, Upload, Download } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

export interface ExperienceDetail {
    id: string;
    companyName: string;
    joiningDate: string;
    leavingDate: string;
    designationAtJoining: string;
    yearsOfService: string;
    fileName: string;
    fileUrl: string;
}

interface ExperienceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    experiences: ExperienceDetail[];
    onSave: (experiences: ExperienceDetail[]) => void;
}

function calculateYearsOfService(joiningDate: string, leavingDate: string): string | null {
    if (!joiningDate || !leavingDate) return null;
    const start = parse(joiningDate, "dd-MM-yyyy", new Date());
    const end = parse(leavingDate, "dd-MM-yyyy", new Date());
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return null;
    const years = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    return years.toFixed(1);
}

export function ExperienceDialog({ open, onOpenChange, experiences, onSave }: ExperienceDialogProps) {
    const [draftExperiences, setDraftExperiences] = useState<ExperienceDetail[]>(experiences);
    const [editingRowIds, setEditingRowIds] = useState<Record<string, boolean>>({});
    const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

    useEffect(() => {
        if (open) {
            setDraftExperiences(experiences);
            setEditingRowIds(
                experiences.reduce((acc, exp) => {
                    acc[exp.id] = false;
                    return acc;
                }, {} as Record<string, boolean>)
            );
        }
    }, [open, experiences]);

    const updateField = (id: string, field: keyof Omit<ExperienceDetail, "id">, value: string) => {
        setDraftExperiences((prev) =>
            prev.map((exp) => {
                if (exp.id !== id) return exp;
                const updated = { ...exp, [field]: value };
                if (field === "joiningDate" || field === "leavingDate") {
                    const calculated = calculateYearsOfService(updated.joiningDate, updated.leavingDate);
                    if (calculated !== null) {
                        updated.yearsOfService = calculated;
                    }
                }
                return updated;
            })
        );
    };

    const handleFileUpload = (id: string, file?: File) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const result = typeof reader.result === "string" ? reader.result : "";
            setDraftExperiences((prev) =>
                prev.map((exp) =>
                    exp.id === id ? { ...exp, fileName: file.name, fileUrl: result } : exp
                )
            );
        };
        reader.readAsDataURL(file);
    };

    const handleDownload = (exp: ExperienceDetail) => {
        if (!exp.fileUrl) return;
        const link = document.createElement("a");
        link.href = exp.fileUrl;
        link.download = exp.fileName || "experience-document";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const toggleEdit = (id: string) => {
        setEditingRowIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const deleteExperience = (id: string) => {
        setDraftExperiences((prev) => prev.filter((exp) => exp.id !== id));
        setEditingRowIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const addNewExperience = () => {
        const nextExp: ExperienceDetail = {
            id: `new-${Date.now()}`,
            companyName: "",
            joiningDate: "",
            leavingDate: "",
            designationAtJoining: "",
            yearsOfService: "",
            fileName: "",
            fileUrl: "",
        };

        setDraftExperiences((prev) => [...prev, nextExp]);
        setEditingRowIds((prev) => ({ ...prev, [nextExp.id]: true }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftExperiences);
    };

    const columns = useMemo<ColumnDef<ExperienceDetail>[]>(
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
                accessorKey: "companyName",
                header: () => (
                    <span>
                        Company Name<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.companyName}
                            onChange={(e) => updateField(row.original.id, "companyName", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Company Name"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[180px]"
                        />
                    );
                },
            },
            {
                accessorKey: "joiningDate",
                header: () => (
                    <span>
                        Joining Date<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.joiningDate}
                            onChange={(value) => updateField(row.original.id, "joiningDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "leavingDate",
                header: "Leaving Date",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <DatePickerInput
                            value={row.original.leavingDate}
                            onChange={(value) => updateField(row.original.id, "leavingDate", value)}
                            placeholder="Select Date"
                            disabled={!isEditing}
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default min-w-[130px]"
                        />
                    );
                },
            },
            {
                accessorKey: "designationAtJoining",
                header: () => (
                    <span>
                        Designation At Joining<span className="text-red-500 font-bold ml-0.5">*</span>
                    </span>
                ),
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.designationAtJoining}
                            onChange={(e) => updateField(row.original.id, "designationAtJoining", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Designation"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium min-w-[180px]"
                        />
                    );
                },
            },
            {
                accessorKey: "yearsOfService",
                header: "Years Of Service",
                cell: ({ row }) => {
                    const isEditing = editingRowIds[row.original.id];
                    return (
                        <Input
                            value={row.original.yearsOfService}
                            onChange={(e) => updateField(row.original.id, "yearsOfService", e.target.value)}
                            disabled={!isEditing}
                            placeholder="Years"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/50 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default font-medium text-center min-w-[110px]"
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
                                onClick={() => deleteExperience(row.original.id)}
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
        data: draftExperiences,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-6xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-4">
                    <div>
                        <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">Experience Details</DialogTitle>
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
                                    <p className="text-sm text-gray-500 dark:text-gray-400">No experience details added yet.</p>
                                    <Button
                                        type="button"
                                        variant="link"
                                        onClick={addNewExperience}
                                        className="text-theme font-semibold mt-1 hover:text-theme/80"
                                    >
                                        Add your first experience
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
                        onClick={addNewExperience}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4 stroke-[3px]" />
                        Add New Experience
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
