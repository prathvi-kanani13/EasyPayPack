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
import { DatePickerInput } from "@/components/DatePickerInput";
import { DataTable } from "@/components/DataTable";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { Save, Trash2, Plus, ArrowLeft, Copy } from "lucide-react";
import {
  type PTAXConfig,
  type Slab,
  findPTAXConfigById,
  upsertStoredPTAXConfig,
} from "./ptaxStore";

const READONLY_CONTROL_CLASS =
  "disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent";

// Default initial values for Add mode
const defaultInitialValues: PTAXConfig = {
  id: "",
  effectiveDate: "",
  active: true,
  formulaDescription: "",
  company: "",
  branch: "",
  salaryHead: "",
  gender: "",
  slabs: [{ lowerLimit: "", upperLimit: "", ptaxAmount: "" }]
};

// Dropdown options
const companyOptions = [
  { value: "THE GANDHIDHAM MERCANTILE CO. OP.", label: "THE GANDHIDHAM MERCANTILE CO. OP." },
  { value: "BANKAI INFORMATICS PVT. LTD.", label: "BANKAI INFORMATICS PVT. LTD." },
  { value: "EasyPay Pack Pvt Ltd", label: "EasyPay Pack Pvt Ltd" }
];

const branchOptions = [
  { value: "Ahmedabad", label: "Ahmedabad" },
  { value: "Gandhidham HO", label: "Gandhidham HO" },
  { value: "Adipur Branch", label: "Adipur Branch" },
  { value: "Maharashtra Branch", label: "Maharashtra Branch" },
  { value: "Gujarat Branch", label: "Gujarat Branch" },
  { value: "Karnataka Branch", label: "Karnataka Branch" },
  { value: "West Bengal Branch", label: "West Bengal Branch" }
];

const salaryHeadOptions = [
  { value: "PTAX", label: "PTAX" },
  { value: "Professional Tax", label: "Professional Tax" }
];

const genderOptions = [
  { value: "ALL", label: "ALL" },
  { value: "MALE", label: "MALE" },
  { value: "FEMALE", label: "FEMALE" }
];

// Validation Schemas
const SlabSchema = Yup.object().shape({
  lowerLimit: Yup.number()
    .typeError("Must be a number")
    .required("Required")
    .min(0, "Min 0"),
  upperLimit: Yup.number()
    .typeError("Must be a number")
    .required("Required")
    .moreThan(Yup.ref("lowerLimit"), "Must be > Lower Limit"),
  ptaxAmount: Yup.number()
    .typeError("Must be a number")
    .required("Required")
    .min(0, "Min 0")
});

const PTAXConfigSchema = Yup.object().shape({
  effectiveDate: Yup.string().required("Effective Date is required"),
  active: Yup.boolean().required("Status is required"),
  formulaDescription: Yup.string().required("Formula Description is required"),
  company: Yup.string().required("Company is required"),
  branch: Yup.string().required("Branch is required"),
  salaryHead: Yup.string().required("Salary Head is required"),
  gender: Yup.string().required("Gender is required"),
  slabs: Yup.array().of(SlabSchema).min(1, "At least one slab is required")
});

export default function ConfigForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const { showAlert } = useAlert();

  const routeState = (location.state as { config?: PTAXConfig; mode?: "view" | "edit" } | null) || null;
  const isViewMode = location.pathname.startsWith("/ptax/view") || routeState?.mode === "view";
  const isEditMode = !isViewMode && (Boolean(id) || location.pathname.startsWith("/ptax/edit") || routeState?.mode === "edit");

  const pageTitle = isViewMode
    ? "View PTAX Configuration"
    : isEditMode
      ? "Edit PTAX Configuration"
      : "Add PTAX Configuration";

  // Determine initial values based on Add, View, or Edit mode
  const initialValues = useMemo(() => {
    if (routeState?.config) return routeState.config;
    if (id) {
      const found = findPTAXConfigById(id);
      if (found) return found;
    }
    return defaultInitialValues;
  }, [id, routeState]);

  return (
    <div className="flex flex-col gap-6">
      {/* Header section with Action Buttons */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate("/ptax/master")}
        >
          <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white mt-0.5" />
          <div className="flex flex-col">
            <h1 className="text-xl md:text-2xl font-bold text-[#202C4B] dark:text-white leading-tight">
              {pageTitle}
            </h1>
          </div>
        </div>

        {/* Top Action buttons */}
        <div className="flex flex-1 justify-end items-center gap-2 ml-2">
          {isViewMode ? (
            <Button
              variant="outline"
              type="button"
              onClick={() => navigate("/ptax/master")}
              className="h-10 text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
            >
              Back
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                type="button"
                onClick={() => navigate("/ptax/master")}
                className="h-10 text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const formEl = document.querySelector("form");
                  if (formEl) formEl.requestSubmit();
                }}
                className="h-10 text-xs font-bold bg-theme hover:bg-theme/90 text-white"
              >
                <Save className="w-4 h-4 mr-1" /> {isEditMode ? "Update" : "Save"}
              </Button>
            </>
          )}
        </div>
      </div>

      <Formik
        initialValues={initialValues}
        validationSchema={PTAXConfigSchema}
        enableReinitialize
        onSubmit={(values, { setSubmitting }) => {
          if (isViewMode) {
            setSubmitting(false);
            return;
          }
          const savedRecord: PTAXConfig = {
            ...values,
            id: values.id || id || `ptax-${Date.now()}`,
          };
          upsertStoredPTAXConfig(savedRecord);

          showAlert({
            title: isEditMode ? "Configuration Updated" : "Configuration Saved",
            description: `The PTAX configuration has been ${isEditMode ? "updated" : "saved"} successfully.`,
            variant: "success"
          });
          navigate("/ptax/master");
          setSubmitting(false);
        }}
      >
        {({ values, errors, touched, setFieldValue, handleChange, handleBlur }) => {
          // Define slab columns to render inside DataTable
          const columns = useMemo<ColumnDef<Slab>[]>(() => [
            {
              id: "srNo",
              header: "SI.",
              cell: (info) => (
                <span className="font-semibold text-gray-500 dark:text-gray-400">{info.row.index + 1}.</span>
              )
            },
            {
              accessorKey: "lowerLimit",
              header: () => <span>Lower Limit <span className="text-red-500">*</span></span>,
              cell: (info) => {
                const idx = info.row.index;
                const slabErrors = errors.slabs?.[idx] as Partial<Record<keyof Slab, string>> | undefined;
                const slabTouched = touched.slabs?.[idx];
                return (
                  <div className="flex flex-col">
                    <Input
                      type="number"
                      name={`slabs.${idx}.lowerLimit`}
                      placeholder="0"
                      value={values.slabs[idx]?.lowerLimit ?? ""}
                      onChange={(e) => {
                        const val = e.target.value === "" ? "" : Number(e.target.value);
                        setFieldValue(`slabs.${idx}.lowerLimit`, val);
                      }}
                      onBlur={handleBlur}
                      disabled={isViewMode}
                      className={`h-9 text-right w-full min-w-30 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                    {slabTouched?.lowerLimit && slabErrors?.lowerLimit && (
                      <span className="text-xs text-red-500 mt-1">{slabErrors.lowerLimit}</span>
                    )}
                  </div>
                );
              }
            },
            {
              accessorKey: "upperLimit",
              header: () => <span>Upper Limit <span className="text-red-500">*</span></span>,
              cell: (info) => {
                const idx = info.row.index;
                const slabErrors = errors.slabs?.[idx] as Partial<Record<keyof Slab, string>> | undefined;
                const slabTouched = touched.slabs?.[idx];
                return (
                  <div className="flex flex-col">
                    <Input
                      type="number"
                      name={`slabs.${idx}.upperLimit`}
                      placeholder="0"
                      value={values.slabs[idx]?.upperLimit ?? ""}
                      onChange={(e) => {
                        const val = e.target.value === "" ? "" : Number(e.target.value);
                        setFieldValue(`slabs.${idx}.upperLimit`, val);
                      }}
                      onBlur={handleBlur}
                      disabled={isViewMode}
                      className={`h-9 text-right w-full min-w-30 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                    {slabTouched?.upperLimit && slabErrors?.upperLimit && (
                      <span className="text-xs text-red-500 mt-1">{slabErrors.upperLimit}</span>
                    )}
                  </div>
                );
              }
            },
            {
              accessorKey: "ptaxAmount",
              header: () => <span>PTAX Amount <span className="text-red-500">*</span></span>,
              cell: (info) => {
                const idx = info.row.index;
                const slabErrors = errors.slabs?.[idx] as Partial<Record<keyof Slab, string>> | undefined;
                const slabTouched = touched.slabs?.[idx];
                return (
                  <div className="flex flex-col">
                    <Input
                      type="number"
                      step="0.01"
                      name={`slabs.${idx}.ptaxAmount`}
                      placeholder="0.00"
                      value={values.slabs[idx]?.ptaxAmount ?? ""}
                      onChange={(e) => {
                        const val = e.target.value === "" ? "" : Number(e.target.value);
                        setFieldValue(`slabs.${idx}.ptaxAmount`, val);
                      }}
                      onBlur={handleBlur}
                      disabled={isViewMode}
                      className={`h-9 text-right w-full min-w-30 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                    />
                    {slabTouched?.ptaxAmount && slabErrors?.ptaxAmount && (
                      <span className="text-xs text-red-500 mt-1">{slabErrors.ptaxAmount}</span>
                    )}
                  </div>
                );
              }
            },
            {
              id: "actions",
              header: "Actions",
              cell: (info) => (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={isViewMode}
                  className="h-8 w-8 text-red-700 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-md cursor-pointer disabled:opacity-40"
                  onClick={() => {
                    const updated = values.slabs.filter((_, i) => i !== info.row.index);
                    setFieldValue("slabs", updated);
                  }}
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )
            }
          ], [values.slabs, errors.slabs, touched.slabs, setFieldValue, handleBlur]);

          // Create react table instance for slabs DataTable
          const table = useReactTable({
            data: values.slabs,
            columns,
            getCoreRowModel: getCoreRowModel()
          });

          return (
            <Form className="w-full flex flex-col gap-6">
              {/* Card 1: Configuration Details */}
              <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                <CardContent className="p-4 space-y-6">
                  <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                    1. Basic Configuration
                  </h3>

                  {/* Form Header Fields Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                    {/* Effective Date */}
                    <div className="col-span-12 md:col-span-4 space-y-2">
                      <Label htmlFor="effectiveDate" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                        Effective Date <span className="text-red-500">*</span>
                      </Label>
                      <DatePickerInput
                        value={values.effectiveDate}
                        onChange={(date) => setFieldValue("effectiveDate", date)}
                        disabled={isViewMode}
                        className={`w-full ${READONLY_CONTROL_CLASS}`}
                      />
                      {touched.effectiveDate && errors.effectiveDate && (
                        <span className="text-xs text-red-500">{errors.effectiveDate}</span>
                      )}
                    </div>

                    {/* Active Switch */}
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

                    {/* Formula Description */}
                    <div className="col-span-12 md:col-span-6 space-y-2">
                      <Label htmlFor="formulaDescription" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                        Formula Description <span className="text-red-500">*</span>
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="formulaDescription"
                          name="formulaDescription"
                          value={values.formulaDescription}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          disabled={isViewMode}
                          placeholder="e.g. 'Basic'+'DA'"
                          className={`flex-1 h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                        />
                        {!isViewMode && (
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 shrink-0 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                            onClick={() => {
                              showAlert({
                                title: "Formula Builder Helper",
                                description: "Select salary heads to insert into the formula description.",
                                variant: "info"
                              });
                            }}
                          >
                            ...
                          </Button>
                        )}
                      </div>
                      {touched.formulaDescription && errors.formulaDescription && (
                        <span className="text-xs text-red-500">{errors.formulaDescription}</span>
                      )}
                    </div>

                    {/* Company Dropdown */}
                    <div className="col-span-12 md:col-span-6 space-y-2">
                      <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                        Company <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={values.company}
                        onValueChange={(val) => setFieldValue("company", val)}
                        disabled={isViewMode}
                      >
                        <SelectTrigger className={`h-10 w-full border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                          <SelectValue placeholder="Select Company" />
                        </SelectTrigger>
                        <SelectContent>
                          {companyOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {touched.company && errors.company && (
                        <span className="text-xs text-red-500">{errors.company}</span>
                      )}
                    </div>

                    {/* Branch Dropdown */}
                    <div className="col-span-12 md:col-span-6 space-y-2">
                      <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                        Branch <span className="text-red-500">*</span>
                      </Label>
                      <div className="flex gap-2">
                        <Select
                          value={values.branch}
                          onValueChange={(val) => setFieldValue("branch", val)}
                          disabled={isViewMode}
                        >
                          <SelectTrigger className={`h-10 flex-1 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                            <SelectValue placeholder="Select Branch" />
                          </SelectTrigger>
                          <SelectContent>
                            {branchOptions.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {!isViewMode && (
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            title="Replicate Branch"
                            className="h-10 w-10 shrink-0 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                            onClick={() => {
                              showAlert({
                                title: "Replicate branch settings",
                                description: "Replicate this configuration setup for other branches.",
                                variant: "info"
                              });
                            }}
                          >
                            <Copy size={16} />
                          </Button>
                        )}
                      </div>
                      {touched.branch && errors.branch && (
                        <span className="text-xs text-red-500">{errors.branch}</span>
                      )}
                    </div>

                    {/* Salary Head Dropdown */}
                    <div className="col-span-12 md:col-span-6 space-y-2">
                      <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                        Salary Head <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={values.salaryHead}
                        onValueChange={(val) => setFieldValue("salaryHead", val)}
                        disabled={isViewMode}
                      >
                        <SelectTrigger className={`h-10 w-full border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                          <SelectValue placeholder="Select Salary Head" />
                        </SelectTrigger>
                        <SelectContent>
                          {salaryHeadOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {touched.salaryHead && errors.salaryHead && (
                        <span className="text-xs text-red-500">{errors.salaryHead}</span>
                      )}
                    </div>

                    {/* Gender Dropdown */}
                    <div className="col-span-12 md:col-span-6 space-y-2">
                      <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                        Gender <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={values.gender}
                        onValueChange={(val) => setFieldValue("gender", val)}
                        disabled={isViewMode}
                      >
                        <SelectTrigger className={`h-10 w-full border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                          <SelectValue placeholder="Select Gender" />
                        </SelectTrigger>
                        <SelectContent>
                          {genderOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {touched.gender && errors.gender && (
                        <span className="text-xs text-red-500">{errors.gender}</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Card 2: Slab Details Section */}
              <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between border-b dark:border-slate-800 pb-3">
                    <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
                      2. PTAX Slab Details
                    </h3>
                    {!isViewMode && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const lastSlab = values.slabs[values.slabs.length - 1];
                          const nextLower = lastSlab ? (Number(lastSlab.upperLimit) || 0) + 1 : 1;
                          setFieldValue("slabs", [
                            ...values.slabs,
                            { lowerLimit: nextLower, upperLimit: "", ptaxAmount: "" }
                          ]);
                        }}
                        className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
                      >
                        <Plus className="h-4 w-4 stroke-[3px]" /> Add Slab
                      </Button>
                    )}
                  </div>

                  <div className="border dark:border-slate-800 rounded-sm overflow-hidden">
                    <DataTable
                      table={table}
                      isLoading={false}
                      isError={false}
                      columnCount={columns.length}
                      errorMessage="No slab configurations found."
                    />
                  </div>

                  {errors.slabs && typeof errors.slabs === "string" && (
                    <span className="text-xs text-red-500">{errors.slabs}</span>
                  )}
                </CardContent>
              </Card>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
