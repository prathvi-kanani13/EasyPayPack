import { useMemo, useState } from "react";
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
import { ArrowLeft, Calculator, Copy, Save, Users } from "lucide-react";
import {
    type PFConfig,
    findPFConfigById,
    initialVpfEmployees,
    upsertStoredPFConfig,
} from "./pfStore";
import { FormulaBuilderDialog } from "./FormulaBuilderDialog";
import { VpfEmployeesDialog } from "./VpfEmployeesDialog";

const READONLY_CONTROL_CLASS =
    "disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent";

// Default initial values for Add mode (start empty so placeholders show)
const defaultInitialValues: PFConfig = {
    id: "",
    effectiveDate: "",
    active: true,
    hrCompany: "",
    accountCompany: "",
    branch: "",
    salaryHead: "",
    formulaDescription: "",
    employerContiAc10Pct: "",
    employerContiAc1Pct: "",
    employeeContiAc1Pct: "",
    adminChargesAc2Pct: "",
    ac21Pct: "",
    ac22Pct: "",
    ac22Amount: "",
    pfUpperLimit: "",
    vpfPct: "",
    vpfLimitPct: "",
    vpfFormula: "",
    vpfEmployees: initialVpfEmployees.map((emp) => ({ ...emp, selected: false, active: false })),
};

const hrCompanyOptions = [
    { label: "ACUTE INFORMATICS PVT.LTD.", value: "ACUTE INFORMATICS PVT.LTD." },
    { label: "EasyPay Pack Pvt Ltd", value: "EasyPay Pack Pvt Ltd" },
    { label: "THE GANDHIDHAM MERCANTILE CO. OP.", value: "THE GANDHIDHAM MERCANTILE CO. OP." },
];

const accountCompanyOptions = [
    { label: "2BANKAI INFORMATICS PVT.LTD.", value: "2BANKAI INFORMATICS PVT.LTD." },
    { label: "ACUTE INFORMATICS PVT.LTD.", value: "ACUTE INFORMATICS PVT.LTD." },
    { label: "EasyPay Pack Pvt Ltd", value: "EasyPay Pack Pvt Ltd" },
];

const branchOptions = [
    { label: "Ahmedabad", value: "Ahmedabad" },
    { label: "Mumbai", value: "Mumbai" },
    { label: "Gujarat Branch", value: "Gujarat Branch" },
    { label: "Maharashtra Branch", value: "Maharashtra Branch" },
];

const salaryHeadOptions = [
    { label: "PF", value: "PF" },
    { label: "EPF", value: "EPF" },
    { label: "Provident Fund", value: "Provident Fund" },
];

const requiredNumberField = (label: string) =>
    Yup.number()
        .typeError("Must be a number")
        .required(`${label} is required`)
        .min(0, "Must be >= 0");

const PFConfigSchema = Yup.object().shape({
    effectiveDate: Yup.string().required("Effective Date is required"),
    active: Yup.boolean().required("Status is required"),
    hrCompany: Yup.string().required("HR Company is required"),
    accountCompany: Yup.string().required("Account Company is required"),
    branch: Yup.string().required("Branch is required"),
    salaryHead: Yup.string().required("Salary Head is required"),
    formulaDescription: Yup.string().required("Formula Description is required"),
    employerContiAc10Pct: requiredNumberField("Employer Conti A/C No.10 %"),
    employerContiAc1Pct: requiredNumberField("Employer Conti A/C No.1 %"),
    employeeContiAc1Pct: requiredNumberField("Employee's Conti. A/C No.1 %"),
    adminChargesAc2Pct: requiredNumberField("Admin Charges A/C No.2 %"),
    ac21Pct: requiredNumberField("A/C No.21 %"),
    ac22Pct: requiredNumberField("A/C No.22 %"),
    ac22Amount: requiredNumberField("A/C No.22 Amount"),
    pfUpperLimit: requiredNumberField("PF Upper Limit"),
    vpfPct: requiredNumberField("VPF %"),
    vpfLimitPct: requiredNumberField("VPF Limit(%)"),
    vpfFormula: Yup.string().required("VPF Formula is required"),
});

export default function PFConfigForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const { showAlert } = useAlert();

    const [formulaTarget, setFormulaTarget] = useState<"formulaDescription" | "vpfFormula" | null>(null);
    const [vpfDialogOpen, setVpfDialogOpen] = useState(false);

    const routeState = (location.state as { config?: PFConfig; mode?: "view" | "edit" } | null) || null;
    const isViewMode = location.pathname.startsWith("/pf/view") || routeState?.mode === "view";
    const isEditMode = !isViewMode && (Boolean(id) || location.pathname.startsWith("/pf/edit") || routeState?.mode === "edit");

    const pageTitle = isViewMode
        ? "View PF Configuration"
        : isEditMode
            ? "Edit PF Configuration"
            : "Add PF Configuration";

    const initialValues = useMemo(() => {
        if (routeState?.config) return routeState.config;
        if (id) {
            const found = findPFConfigById(id);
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
                    onClick={() => navigate("/pf/master")}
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
                            onClick={() => navigate("/pf/master")}
                            className="h-10 text-xs font-bold border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                        >
                            Back
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                type="button"
                                onClick={() => navigate("/pf/master")}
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
                validationSchema={PFConfigSchema}
                enableReinitialize
                onSubmit={(values, { setSubmitting }) => {
                    if (isViewMode) {
                        setSubmitting(false);
                        return;
                    }
                    const savedRecord: PFConfig = {
                        ...values,
                        id: values.id || id || `pf-${Date.now()}`,
                    };
                    upsertStoredPFConfig(savedRecord);

                    showAlert({
                        title: isEditMode ? "Configuration Updated" : "Configuration Saved",
                        description: `The PF configuration has been ${isEditMode ? "updated" : "saved"} successfully.`,
                        variant: "success",
                    });
                    navigate("/pf/master");
                    setSubmitting(false);
                }}
            >
                {({ values, errors, touched, setFieldValue, handleChange, handleBlur }) => {
                    const selectedVpfCount = (values.vpfEmployees || []).filter((e) => e.selected).length;

                    const renderNumericField = (
                        name: keyof PFConfig,
                        label: string,
                        placeholder = "0.00",
                        step = "0.01"
                    ) => {
                        const fieldError = errors[name];
                        const fieldTouched = touched[name];
                        return (
                            <div className="space-y-2">
                                <Label htmlFor={String(name)} className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                    {label} <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id={String(name)}
                                    type="number"
                                    step={step}
                                    name={String(name)}
                                    placeholder={placeholder}
                                    value={values[name] as number | ""}
                                    onChange={(e) => {
                                        const val = e.target.value === "" ? "" : Number(e.target.value);
                                        setFieldValue(String(name), val);
                                    }}
                                    onBlur={handleBlur}
                                    disabled={isViewMode}
                                    className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                />
                                {fieldTouched && typeof fieldError === "string" && (
                                    <span className="text-xs text-red-500">{fieldError}</span>
                                )}
                            </div>
                        );
                    };

                    return (
                        <Form className="w-full flex flex-col gap-6">
                            {/* Card 1: Basic & Organization Information */}
                            <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                                <CardContent className="p-4 space-y-6">
                                    <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                                        1. Basic & Organization Information
                                    </h3>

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
                                                    placeholder="e.g. Basic + DA"
                                                    className={`flex-1 h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                                />
                                                {!isViewMode && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => setFormulaTarget("formulaDescription")}
                                                        className="h-10 px-3 shrink-0 border-theme text-theme hover:bg-theme/5 text-xs font-semibold gap-1.5 cursor-pointer"
                                                    >
                                                        <Calculator size={15} />
                                                        Formula Builder
                                                    </Button>
                                                )}
                                            </div>
                                            {touched.formulaDescription && errors.formulaDescription && (
                                                <span className="text-xs text-red-500">{errors.formulaDescription}</span>
                                            )}
                                        </div>

                                        {/* HR Company */}
                                        <div className="col-span-12 md:col-span-4 space-y-2">
                                            <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                HR Company <span className="text-red-500">*</span>
                                            </Label>
                                            <Select
                                                value={values.hrCompany}
                                                onValueChange={(val) => setFieldValue("hrCompany", val)}
                                                disabled={isViewMode}
                                            >
                                                <SelectTrigger className={`h-10 w-full border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                                                    <SelectValue placeholder="Select HR Company" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {hrCompanyOptions.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {touched.hrCompany && errors.hrCompany && (
                                                <span className="text-xs text-red-500">{errors.hrCompany}</span>
                                            )}
                                        </div>

                                        {/* Account Company */}
                                        <div className="col-span-12 md:col-span-4 space-y-2">
                                            <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                Account Company <span className="text-red-500">*</span>
                                            </Label>
                                            <Select
                                                value={values.accountCompany}
                                                onValueChange={(val) => setFieldValue("accountCompany", val)}
                                                disabled={isViewMode}
                                            >
                                                <SelectTrigger className={`h-10 w-full border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                                                    <SelectValue placeholder="Select Account Company" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {accountCompanyOptions.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value} className="cursor-pointer">
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {touched.accountCompany && errors.accountCompany && (
                                                <span className="text-xs text-red-500">{errors.accountCompany}</span>
                                            )}
                                        </div>

                                        {/* Branch */}
                                        <div className="col-span-12 md:col-span-4 space-y-2">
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
                                                                description: "Replicate this PF configuration setup for other branches.",
                                                                variant: "info",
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
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Card 2: Contribution Configuration & Limits */}
                            <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                                <CardContent className="p-4 space-y-6">
                                    <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                                        2. Contribution Configuration & Limits
                                    </h3>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                                        {renderNumericField("employerContiAc10Pct", "Employer Conti A/C No.10 %", "0.00")}
                                        {renderNumericField("employerContiAc1Pct", "Employer Conti A/C No.1 %", "0.00")}
                                        {renderNumericField("adminChargesAc2Pct", "Admin Charges A/C No.2 %", "0.00")}
                                        {renderNumericField("employeeContiAc1Pct", "Employee's Conti. A/C No.1 %", "0.00")}
                                        {renderNumericField("ac21Pct", "A/C No.21 %", "0.00")}
                                        {renderNumericField("ac22Pct", "A/C No.22 %", "0.000", "0.001")}
                                        {renderNumericField("ac22Amount", "A/C No.22 Amount", "0", "1")}
                                        {renderNumericField("pfUpperLimit", "PF Upper Limit", "0.00")}

                                        {/* Salary Head Mapping */}
                                        <div className="space-y-2">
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
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Card 3: VPF Configuration */}
                            <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                                <CardContent className="p-4 space-y-4">
                                    <div className="flex items-center justify-between flex-wrap gap-3 border-b dark:border-slate-800 pb-3">
                                        <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">
                                            3. VPF Configuration
                                        </h3>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setVpfDialogOpen(true)}
                                            className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
                                        >
                                            <Users className="h-4 w-4" />
                                            Configure VPF ({selectedVpfCount})
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                                        <div className="col-span-12 md:col-span-3">
                                            {renderNumericField("vpfPct", "VPF %", "0.00")}
                                        </div>
                                        <div className="col-span-12 md:col-span-3">
                                            {renderNumericField("vpfLimitPct", "VPF Limit(%)", "0.00")}
                                        </div>
                                        <div className="col-span-12 md:col-span-6 space-y-2">
                                            <Label htmlFor="vpfFormula" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                                VPF Formula <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="flex gap-2">
                                                <Input
                                                    id="vpfFormula"
                                                    name="vpfFormula"
                                                    value={values.vpfFormula}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    disabled={isViewMode}
                                                    placeholder="e.g. Basic + PF + DA"
                                                    className={`flex-1 h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                                />
                                                {!isViewMode && (
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={() => setFormulaTarget("vpfFormula")}
                                                        title="Open Formula Builder"
                                                        className="h-10 px-3 shrink-0 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                                                    >
                                                        ...
                                                    </Button>
                                                )}
                                            </div>
                                            {touched.vpfFormula && errors.vpfFormula && (
                                                <span className="text-xs text-red-500">{errors.vpfFormula}</span>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Interactive Dialogs */}
                            <FormulaBuilderDialog
                                open={formulaTarget !== null}
                                onOpenChange={(isOpen) => {
                                    if (!isOpen) setFormulaTarget(null);
                                }}
                                initialFormula={
                                    formulaTarget === "vpfFormula"
                                        ? values.vpfFormula
                                        : values.formulaDescription
                                }
                                title={
                                    formulaTarget === "vpfFormula"
                                        ? "VPF Formula Builder"
                                        : "Formula Builder"
                                }
                                readOnly={isViewMode}
                                onApply={(nextFormula) => {
                                    if (formulaTarget) {
                                        setFieldValue(formulaTarget, nextFormula);
                                    }
                                }}
                            />

                            <VpfEmployeesDialog
                                open={vpfDialogOpen}
                                onOpenChange={setVpfDialogOpen}
                                employees={values.vpfEmployees}
                                readOnly={isViewMode}
                                onSave={(updated) => setFieldValue("vpfEmployees", updated)}
                            />
                        </Form>
                    );
                }}
            </Formik>
        </div>
    );
}
