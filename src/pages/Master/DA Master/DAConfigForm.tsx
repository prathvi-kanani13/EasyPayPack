/* eslint-disable react-hooks/incompatible-library */
/* eslint-disable react-hooks/rules-of-hooks */
import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useAlert } from "@/context/AlertContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { DatePickerInput } from "@/components/DatePickerInput";
import { DataTable } from "@/components/DataTable";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { ArrowLeft, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import {
    type BasicSalarySlabRow,
    type DAConfig,
    type DAConfigCategoryType,
    type DAIndexDetailRow,
    type DAIndexRecordType,
    type DALimitDetailRow,
    defaultSampleBasicSlabs,
    defaultSampleLimitRows,
    findDAConfigById,
    upsertStoredDAConfig,
} from "./daStore";

const READONLY_CONTROL_CLASS =
    "disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent";

const GRADE_OPTIONS = ["OFF", "GM", "MN", "CLERK", "SS", "Officer", "Manager", "Executive", "Staff", "Trainee"];
const DESIGNATION_OPTIONS = [
    "OFF",
    "GM",
    "MN",
    "CLERK",
    "SS",
    "Software Developer",
    "Quality Analyst",
    "HR Executive",
    "Accountant",
];
const CATEGORY_OPTIONS = ["General", "Officer", "Staff", "Workmen"];

const DAConfigSchema = Yup.object().shape({
    effectiveDate: Yup.string().required("Effective Date is required"),
    templateName: Yup.string().required("Template Name is required"),
    active: Yup.boolean().required("Status is required"),
});

export default function DAConfigForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const { showAlert } = useAlert();

    const routeState = (location.state as {
        config?: DAConfig;
        configCategory?: DAConfigCategoryType;
        recordType?: DAIndexRecordType;
        mode?: "view" | "edit" | "add";
    } | null) || null;

    const isViewMode = location.pathname.startsWith("/da/view") || routeState?.mode === "view";
    const isEditMode = !isViewMode && (Boolean(id) || location.pathname.startsWith("/da/edit") || routeState?.mode === "edit");

    const sourceConfig = useMemo<DAConfig | undefined>(() => {
        if (routeState?.config) return routeState.config;
        if (id) return findDAConfigById(id);
        return undefined;
    }, [id, routeState]);

    const initialValues = useMemo<DAConfig>(() => {
        if (sourceConfig) return sourceConfig;
        return {
            id: "",
            configCategory: routeState?.configCategory ?? "da-index-wise",
            recordType: routeState?.recordType ?? "DA Index",
            templateName: "",
            effectiveDate: "",
            category: "",
            active: true,
            indexDetails: [],
            limitDetails: [],
            basicSlabs: [],
        };
    }, [routeState, sourceConfig]);

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={DAConfigSchema}
            enableReinitialize
            onSubmit={(values, { setSubmitting }) => {
                if (isViewMode) {
                    setSubmitting(false);
                    return;
                }

                const savedRecord: DAConfig = {
                    ...values,
                    id: isEditMode && sourceConfig?.id ? sourceConfig.id : `da-${Date.now()}`,
                    category: values.category || "General",
                };

                upsertStoredDAConfig(savedRecord);
                showAlert({
                    title: isEditMode ? "Configuration Updated" : "Configuration Saved",
                    description: `The DA configuration has been ${isEditMode ? "updated" : "saved"} successfully.`,
                    variant: "success",
                });
                navigate("/da/master");
                setSubmitting(false);
            }}
        >
            {({ values, errors, touched, setFieldValue, handleChange, handleBlur, submitForm }) => {
                const selectedFormType: "DA Index" | "DA Limit" | "Basic Wise" =
                    values.configCategory === "basic-wise" ? "Basic Wise" : values.recordType;
                const modePrefix = isViewMode ? "View" : isEditMode ? "Edit" : "Add";
                const pageTitle = `${modePrefix} ${selectedFormType}`;

                    const indexColumns = useMemo<ColumnDef<DAIndexDetailRow>[]>(
                        () => [
                            {
                                id: "srNo",
                                header: "Sr. No.",
                                cell: ({ row }) => (
                                    <span className="font-semibold text-gray-500 dark:text-gray-400">
                                        {row.index + 1}.
                                    </span>
                                ),
                            },
                            {
                                accessorKey: "parameterId",
                                header: () => (
                                    <span>
                                        DA Index Parameter ID <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Input
                                            value={values.indexDetails[idx]?.parameterId ?? ""}
                                            placeholder="Enter Parameter ID"
                                            disabled={isViewMode}
                                            onChange={(e) =>
                                                setFieldValue(`indexDetails.${idx}.parameterId`, e.target.value)
                                            }
                                            className={`h-9 text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}
                                        />
                                    );
                                },
                            },
                            {
                                accessorKey: "amount",
                                header: () => (
                                    <span>
                                        DA Index Amount (Rs.) <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={values.indexDetails[idx]?.amount ?? ""}
                                            placeholder="0.00"
                                            disabled={isViewMode}
                                            onChange={(e) =>
                                                setFieldValue(
                                                    `indexDetails.${idx}.amount`,
                                                    e.target.value === "" ? "" : Number(e.target.value)
                                                )
                                            }
                                            className={`h-9 text-right text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}
                                        />
                                    );
                                },
                            },
                            {
                                id: "actions",
                                header: "Actions",
                                cell: ({ row }) => (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={isViewMode}
                                        onClick={() => {
                                            setFieldValue(
                                                "indexDetails",
                                                values.indexDetails.filter((item) => item.id !== row.original.id)
                                            );
                                        }}
                                        className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer disabled:opacity-40"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                ),
                            },
                        ],
                        [values.indexDetails, setFieldValue]
                    );

                    const limitColumns = useMemo<ColumnDef<DALimitDetailRow>[]>(
                        () => [
                            {
                                id: "srNo",
                                header: "Sr. No.",
                                cell: ({ row }) => (
                                    <span className="font-semibold text-gray-500 dark:text-gray-400">
                                        {row.index + 1}.
                                    </span>
                                ),
                            },
                            {
                                accessorKey: "grade",
                                header: () => (
                                    <span>
                                        Grade <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Select
                                            value={values.limitDetails[idx]?.grade ?? ""}
                                            disabled={isViewMode}
                                            onValueChange={(val) =>
                                                setFieldValue(`limitDetails.${idx}.grade`, val)
                                            }
                                        >
                                            <SelectTrigger size="default" className={`h-9 min-w-[110px] rounded-lg shadow-none text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}>
                                                <SelectValue placeholder="Grade" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {GRADE_OPTIONS.map((opt) => (
                                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    );
                                },
                            },
                            {
                                accessorKey: "designation",
                                header: () => (
                                    <span>
                                        Designation <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Select
                                            value={values.limitDetails[idx]?.designation ?? ""}
                                            disabled={isViewMode}
                                            onValueChange={(val) =>
                                                setFieldValue(`limitDetails.${idx}.designation`, val)
                                            }
                                        >
                                            <SelectTrigger size="default" className={`h-9 min-w-[130px] rounded-lg shadow-none text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}>
                                                <SelectValue placeholder="Designation" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {DESIGNATION_OPTIONS.map((opt) => (
                                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    );
                                },
                            },
                            {
                                accessorKey: "parameterId",
                                header: () => (
                                    <span>
                                        DA Parameter ID <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Input
                                            value={values.limitDetails[idx]?.parameterId ?? ""}
                                            placeholder="Parameter ID"
                                            disabled={isViewMode}
                                            onChange={(e) =>
                                                setFieldValue(`limitDetails.${idx}.parameterId`, e.target.value)
                                            }
                                            className={`h-9 min-w-[100px] text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}
                                        />
                                    );
                                },
                            },
                            {
                                accessorKey: "limitAmount",
                                header: () => (
                                    <span>
                                        Limit Amount (Rs.) <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={values.limitDetails[idx]?.limitAmount ?? ""}
                                            placeholder="0.00"
                                            disabled={isViewMode}
                                            onChange={(e) =>
                                                setFieldValue(
                                                    `limitDetails.${idx}.limitAmount`,
                                                    e.target.value === "" ? "" : Number(e.target.value)
                                                )
                                            }
                                            className={`h-9 min-w-[120px] text-right text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}
                                        />
                                    );
                                },
                            },
                            {
                                accessorKey: "afterLimitPct",
                                header: () => (
                                    <span>
                                        After Limit (%) <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={values.limitDetails[idx]?.afterLimitPct ?? ""}
                                            placeholder="0.00"
                                            disabled={isViewMode}
                                            onChange={(e) =>
                                                setFieldValue(
                                                    `limitDetails.${idx}.afterLimitPct`,
                                                    e.target.value === "" ? "" : Number(e.target.value)
                                                )
                                            }
                                            className={`h-9 min-w-[100px] text-right text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}
                                        />
                                    );
                                },
                            },
                            {
                                id: "actions",
                                header: "Actions",
                                cell: ({ row }) => (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={isViewMode}
                                        onClick={() => {
                                            setFieldValue(
                                                "limitDetails",
                                                values.limitDetails.filter((item) => item.id !== row.original.id)
                                            );
                                        }}
                                        className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer disabled:opacity-40"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                ),
                            },
                        ],
                        [values.limitDetails, setFieldValue]
                    );

                    const basicSlabColumns = useMemo<ColumnDef<BasicSalarySlabRow>[]>(
                        () => [
                            {
                                id: "srNo",
                                header: "Sr. No.",
                                cell: ({ row }) => (
                                    <span className="font-semibold text-gray-500 dark:text-gray-400">
                                        {row.index + 1}.
                                    </span>
                                ),
                            },
                            {
                                accessorKey: "basicSalary",
                                header: () => (
                                    <span>
                                        Basic Salary <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={values.basicSlabs[idx]?.basicSalary ?? ""}
                                            placeholder="0.00"
                                            disabled={isViewMode}
                                            onChange={(e) =>
                                                setFieldValue(
                                                    `basicSlabs.${idx}.basicSalary`,
                                                    e.target.value === "" ? "" : Number(e.target.value)
                                                )
                                            }
                                            className={`h-9 text-right text-xs border-slate-200 dark:border-slate-800 ${READONLY_CONTROL_CLASS}`}
                                        />
                                    );
                                },
                            },
                            {
                                accessorKey: "percentage",
                                header: () => (
                                    <span>
                                        Percentage <span className="text-red-500">*</span>
                                    </span>
                                ),
                                cell: ({ row }) => {
                                    const idx = row.index;
                                    return (
                                        <InputGroup className="h-9">
                                            <InputGroupInput
                                                type="number"
                                                step="0.01"
                                                value={values.basicSlabs[idx]?.percentage ?? ""}
                                                placeholder="0.00"
                                                disabled={isViewMode}
                                                onChange={(e) =>
                                                    setFieldValue(
                                                        `basicSlabs.${idx}.percentage`,
                                                        e.target.value === "" ? "" : Number(e.target.value)
                                                    )
                                                }
                                                className={`text-right text-xs ${READONLY_CONTROL_CLASS}`}
                                            />
                                            <InputGroupAddon align="inline-end">
                                                <InputGroupText className="text-xs font-semibold">%</InputGroupText>
                                            </InputGroupAddon>
                                        </InputGroup>
                                    );
                                },
                            },
                            {
                                id: "actions",
                                header: "Actions",
                                cell: ({ row }) => (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={isViewMode}
                                        onClick={() => {
                                            setFieldValue(
                                                "basicSlabs",
                                                values.basicSlabs.filter((item) => item.id !== row.original.id)
                                            );
                                        }}
                                        className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer disabled:opacity-40"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                ),
                            },
                        ],
                        [values.basicSlabs, setFieldValue]
                    );

                    const indexTable = useReactTable({
                        data: values.indexDetails,
                        columns: indexColumns,
                        getCoreRowModel: getCoreRowModel(),
                    });

                    const limitTable = useReactTable({
                        data: values.limitDetails,
                        columns: limitColumns,
                        getCoreRowModel: getCoreRowModel(),
                    });

                    const basicSlabTable = useReactTable({
                        data: values.basicSlabs,
                        columns: basicSlabColumns,
                        getCoreRowModel: getCoreRowModel(),
                    });

                    return (
                        <div className="flex flex-col gap-6">
                            {/* Top Header */}
                            <div className="flex items-center justify-between flex-wrap gap-4">
                                <div
                                    className="flex items-center gap-3 cursor-pointer"
                                    onClick={() => navigate("/da/master")}
                                >
                                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white mt-0.5" />
                                    <div className="flex flex-col">
                                        <h1 className="text-xl md:text-2xl font-bold text-[#202C4B] dark:text-white leading-tight">
                                            {pageTitle}
                                        </h1>
                                    </div>
                                </div>

                                {/* Top Action buttons */}
                                {!isViewMode && (
                                    <div className="flex flex-1 justify-end items-center gap-2 ml-2">
                                        <Button
                                            variant="outline"
                                            type="button"
                                            onClick={() => navigate("/da/master")}
                                            className="h-10 text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="button"
                                            onClick={submitForm}
                                            className="h-10 text-xs font-bold bg-theme hover:bg-theme/90 text-white"
                                        >
                                            <Save className="w-4 h-4 mr-1" /> {isEditMode ? "Update" : "Save"}
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <Form className="w-full flex flex-col gap-6">
                            {/* Card 1: Basic Information (matches PTAX / PF ConfigForm layout) */}
                            <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                                <CardContent className="p-4 space-y-6">
                                    <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                                        1. Basic Information
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                                        {/* Effective Date */}
                                        <div className="col-span-12 md:col-span-3 space-y-2">
                                            <Label htmlFor="effectiveDate" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Effective Date <span className="text-red-500">*</span>
                                            </Label>
                                            <DatePickerInput
                                                value={values.effectiveDate}
                                                onChange={(date) => setFieldValue("effectiveDate", date)}
                                                placeholder="Select Effective Date"
                                                disabled={isViewMode}
                                                className={`w-full h-10 ${READONLY_CONTROL_CLASS}`}
                                            />
                                            {touched.effectiveDate && errors.effectiveDate && (
                                                <span className="text-xs text-red-500">{errors.effectiveDate}</span>
                                            )}
                                        </div>

                                        {/* Template Name */}
                                        <div className="col-span-12 md:col-span-4 space-y-2">
                                            <Label htmlFor="templateName" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Template Name <span className="text-red-500">*</span>
                                            </Label>
                                            <Input
                                                id="templateName"
                                                name="templateName"
                                                value={values.templateName}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                placeholder="Enter Template Name"
                                                disabled={isViewMode}
                                                className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                            />
                                            {touched.templateName && errors.templateName && (
                                                <span className="text-xs text-red-500">{errors.templateName}</span>
                                            )}
                                        </div>

                                        {/* Configuration Type */}
                                        <div className="col-span-12 md:col-span-3 space-y-2">
                                            <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Configuration Type <span className="text-red-500">*</span>
                                            </Label>
                                            <Select
                                                value={selectedFormType}
                                                disabled={isViewMode || isEditMode}
                                                onValueChange={(val) => {
                                                    if (val === "Basic Wise") {
                                                        setFieldValue("configCategory", "basic-wise");
                                                    } else {
                                                        setFieldValue("configCategory", "da-index-wise");
                                                        setFieldValue("recordType", val);
                                                    }
                                                }}
                                            >
                                                <SelectTrigger size="lg" className={`h-10 w-full rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                                                    <SelectValue placeholder="Select Type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="DA Index">DA Index</SelectItem>
                                                    <SelectItem value="DA Limit">DA Limit</SelectItem>
                                                    <SelectItem value="Basic Wise">Basic Wise</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        {/* Active / Status Switch */}
                                        <div className="col-span-12 md:col-span-2 space-y-2">
                                            <Label htmlFor="active" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Active <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="h-10 flex items-center">
                                                <Switch
                                                    id="active"
                                                    checked={values.active}
                                                    onCheckedChange={(checked) => setFieldValue("active", checked)}
                                                    disabled={isViewMode}
                                                />
                                            </div>
                                        </div>

                                        {values.configCategory === "basic-wise" && (
                                            <div className="col-span-12 md:col-span-4 space-y-2">
                                                <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                    Category
                                                </Label>
                                                <div className="flex gap-2">
                                                    <Select
                                                        value={values.category}
                                                        onValueChange={(val) => setFieldValue("category", val)}
                                                        disabled={isViewMode}
                                                    >
                                                        <SelectTrigger size="lg" className={`h-10 flex-1 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                                                            <SelectValue placeholder="Select Category" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {CATEGORY_OPTIONS.map((opt) => (
                                                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>

                                                    {!isViewMode && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setFieldValue(
                                                                    "basicSlabs",
                                                                    defaultSampleBasicSlabs.map((row, idx) => ({
                                                                        ...row,
                                                                        id: `bs-pop-${Date.now()}-${idx}`,
                                                                    }))
                                                                )
                                                            }
                                                            className="h-10 px-4 border-theme text-theme hover:bg-theme/5 hover:text-theme font-semibold flex items-center gap-1.5 cursor-pointer"
                                                        >
                                                            <Sparkles className="h-4 w-4" />
                                                            Populate
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {values.configCategory === "basic-wise" ? (
                                /* Basic Wise Salary Slabs */
                                <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                                    <CardContent className="p-4 space-y-4">
                                        <div className="flex items-center justify-between border-b dark:border-slate-800 pb-3">
                                            <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
                                                2. Basic Salary Slabs
                                            </h3>
                                            {!isViewMode && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setFieldValue("basicSlabs", [
                                                            ...values.basicSlabs,
                                                            { id: `bs-${Date.now()}`, basicSalary: "", percentage: "" },
                                                        ])
                                                    }
                                                    className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
                                                >
                                                    <Plus className="h-4 w-4 stroke-[3px]" /> Add Row
                                                </Button>
                                            )}
                                        </div>

                                        <div className="border dark:border-slate-800 rounded-sm overflow-hidden">
                                            <DataTable
                                                table={basicSlabTable}
                                                isLoading={false}
                                                isError={false}
                                                columnCount={basicSlabColumns.length}
                                                errorMessage="No basic salary slabs added."
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            ) : (
                                <>
                                    {/* DA Index Details */}
                                    {values.recordType === "DA Index" && (
                                        <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                                            <CardContent className="p-4 space-y-4">
                                                <div className="flex items-center justify-between border-b dark:border-slate-800 pb-3">
                                                    <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
                                                        2. DA Index Details
                                                    </h3>
                                                    {!isViewMode && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setFieldValue("indexDetails", [
                                                                    ...values.indexDetails,
                                                                    { id: `di-${Date.now()}`, parameterId: "", amount: "" },
                                                                ])
                                                            }
                                                            className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
                                                        >
                                                            <Plus className="h-4 w-4 stroke-[3px]" /> Add Row
                                                        </Button>
                                                    )}
                                                </div>

                                                <div className="border dark:border-slate-800 rounded-sm overflow-hidden">
                                                    <DataTable
                                                        table={indexTable}
                                                        isLoading={false}
                                                        isError={false}
                                                        columnCount={indexColumns.length}
                                                        errorMessage="No DA index details added."
                                                    />
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}

                                    {/* DA Limit Details */}
                                    <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                                        <CardContent className="p-4 space-y-4">
                                            <div className="flex items-center justify-between border-b dark:border-slate-800 pb-3">
                                                <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
                                                    {values.recordType === "DA Index" ? "3. DA Limit Details" : "2. DA Limit Details"}
                                                </h3>
                                                {!isViewMode && (
                                                    <div className="flex items-center gap-2">
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setFieldValue(
                                                                    "limitDetails",
                                                                    defaultSampleLimitRows.map((row, idx) => ({
                                                                        ...row,
                                                                        id: `dl-pop-${Date.now()}-${idx}`,
                                                                    }))
                                                                )
                                                            }
                                                            className="h-10 px-4 border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl font-semibold flex items-center gap-1.5 cursor-pointer"
                                                        >
                                                            <Sparkles className="h-4 w-4" /> Populate
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                setFieldValue("limitDetails", [
                                                                    ...values.limitDetails,
                                                                    {
                                                                        id: `dl-${Date.now()}`,
                                                                        grade: "",
                                                                        designation: "",
                                                                        parameterId: "",
                                                                        limitAmount: "",
                                                                        afterLimitPct: "",
                                                                    },
                                                                ])
                                                            }
                                                            className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
                                                        >
                                                            <Plus className="h-4 w-4 stroke-[3px]" /> Add Row
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="border dark:border-slate-800 rounded-sm overflow-hidden">
                                                <DataTable
                                                    table={limitTable}
                                                    isLoading={false}
                                                    isError={false}
                                                    columnCount={limitColumns.length}
                                                    errorMessage="No DA limit details added."
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>
                                </>
                            )}
                        </Form>
                        </div>
                    );
                }}
            </Formik>
    );
}
