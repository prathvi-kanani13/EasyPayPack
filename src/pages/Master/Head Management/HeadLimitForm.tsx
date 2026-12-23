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
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { DatePickerInput } from "@/components/DatePickerInput";
import { ArrowLeft, Save } from "lucide-react";
import { FormulaBuilderDialog } from "../PF Master/FormulaBuilderDialog";
import {
    type HeadLimitConfig,
    findHeadLimitConfigById,
    upsertStoredHeadLimitConfig,
} from "./headManagementStore";

const READONLY_CONTROL_CLASS =
    "disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent";

const BRANCH_GRADE_OPTIONS = [
    "Grade Wise - Officer",
    "Grade Wise - Manager",
    "Grade Wise - Executive",
    "Branch Wise - Ahmedabad",
    "Branch Wise - Mumbai",
    "All Branches",
];

const SALARY_HEAD_OPTIONS = [
    "HRA",
    "Basic",
    "DA",
    "Conveyance",
    "Special Allowance",
    "PF",
    "PTAX",
];

const GRADE_OPTIONS = ["Officer", "Manager", "Executive", "Staff", "Trainee", "All"];

// Default empty values for Add mode so placeholders show cleanly
const defaultInitialValues: HeadLimitConfig = {
    id: "",
    effectiveDate: "",
    salaryHead: "",
    branchGrade: "",
    grade: "",
    formula: "",
    minLimit: "",
    maxLimit: "",
    percentage: "",
    active: true,
    metroCity: "",
    branchWise: false,
};

const HeadLimitSchema = Yup.object().shape({
    effectiveDate: Yup.string().required("Effective Date is required"),
    branchGrade: Yup.string().required("Branch / Grade is required"),
    formula: Yup.string().required("Formula is required"),
    salaryHead: Yup.string().required("Salary Head is required"),
    grade: Yup.string().required("Grade is required"),
    minLimit: Yup.number().typeError("Must be a number").required("Minimum limit is required").min(0, "Must be >= 0"),
    maxLimit: Yup.number()
        .typeError("Must be a number")
        .required("Maximum limit is required")
        .min(Yup.ref("minLimit"), "Must be >= Minimum limit"),
    percentage: Yup.number()
        .typeError("Must be a number")
        .required("Percentage is required")
        .min(0, "Must be >= 0")
        .max(100, "Must be <= 100"),
});

export default function HeadLimitForm() {
    const navigate = useNavigate();
    const location = useLocation();
    const { id } = useParams<{ id: string }>();
    const { showAlert } = useAlert();

    const [formulaDialogOpen, setFormulaDialogOpen] = useState(false);

    const routeState = (location.state as { config?: HeadLimitConfig; mode?: "view" | "edit" } | null) || null;
    const isViewMode = location.pathname.startsWith("/head-management/view") || routeState?.mode === "view";
    const isEditMode = !isViewMode && (Boolean(id) || location.pathname.startsWith("/head-management/edit") || routeState?.mode === "edit");

    const pageTitle = isViewMode
        ? "View Head Wise Limit"
        : isEditMode
            ? "Edit Head Wise Limit"
            : "Add Head Wise Limit";

    const initialValues = useMemo(() => {
        if (routeState?.config) return routeState.config;
        if (id) {
            const found = findHeadLimitConfigById(id);
            if (found) return found;
        }
        return defaultInitialValues;
    }, [id, routeState]);

    return (
        <div className="flex flex-col gap-6">
            {/* Top Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => navigate("/head-management/master")}
                >
                    <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white mt-0.5" />
                    <div className="flex flex-col">
                        <h1 className="text-xl md:text-2xl font-bold text-[#202C4B] dark:text-white leading-tight">
                            {pageTitle}
                        </h1>
                    </div>
                </div>

                {!isViewMode && (
                    <div className="flex flex-1 justify-end items-center gap-2 ml-2">
                        <Button
                            variant="outline"
                            type="button"
                            onClick={() => navigate("/head-management/master")}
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
                    </div>
                )}
            </div>

            <Formik
                initialValues={initialValues}
                validationSchema={HeadLimitSchema}
                enableReinitialize
                onSubmit={(values, { setSubmitting }) => {
                    if (isViewMode) {
                        setSubmitting(false);
                        return;
                    }

                    const savedRecord: HeadLimitConfig = {
                        ...values,
                        id: isEditMode && (values.id || id) ? values.id || id! : `hl-${Date.now()}`,
                    };

                    upsertStoredHeadLimitConfig(savedRecord);
                    showAlert({
                        title: isEditMode ? "Configuration Updated" : "Configuration Saved",
                        description: `Head Wise Limit has been ${isEditMode ? "updated" : "saved"} successfully.`,
                        variant: "success",
                    });
                    navigate("/head-management/master");
                    setSubmitting(false);
                }}
            >
                {({ values, errors, touched, setFieldValue, handleChange, handleBlur }) => (
                    <Form className="w-full flex flex-col gap-6">
                        <Card className="bg-white dark:bg-background border dark:border-slate-800 rounded-sm shadow-sm">
                            <CardContent className="p-4 space-y-6">
                                <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider border-b dark:border-slate-800 pb-3">
                                    Head Wise Limit Configuration
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                                    {/* Effective Date */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Effective Date <span className="text-red-500">*</span>
                                        </Label>
                                        <DatePickerInput
                                            value={values.effectiveDate}
                                            onChange={(date) => setFieldValue("effectiveDate", date)}
                                            placeholder="Select Effective Date"
                                            disabled={isViewMode}
                                            className={`w-full h-10 px-2.5 rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs ${READONLY_CONTROL_CLASS}`}
                                        />
                                        {touched.effectiveDate && errors.effectiveDate && (
                                            <span className="text-xs text-red-500">{errors.effectiveDate}</span>
                                        )}
                                    </div>

                                    {/* Branch / Grade */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Branch / Grade <span className="text-red-500">*</span>
                                        </Label>
                                        <Select
                                            value={values.branchGrade}
                                            onValueChange={(val) => setFieldValue("branchGrade", val)}
                                            disabled={isViewMode}
                                        >
                                            <SelectTrigger size="lg" className={`h-10 w-full rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                                                <SelectValue placeholder="Select Branch / Grade" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {BRANCH_GRADE_OPTIONS.map((opt) => (
                                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {touched.branchGrade && errors.branchGrade && (
                                            <span className="text-xs text-red-500">{errors.branchGrade}</span>
                                        )}
                                    </div>

                                    {/* Formula */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label htmlFor="formula" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Formula <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="flex gap-2">
                                            <Input
                                                id="formula"
                                                name="formula"
                                                value={values.formula}
                                                onChange={handleChange}
                                                onBlur={handleBlur}
                                                disabled={isViewMode}
                                                placeholder="Click ... to build formula"
                                                className={`flex-1 h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                            />
                                            {!isViewMode && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => setFormulaDialogOpen(true)}
                                                    title="Open Formula Builder"
                                                    className="h-10 px-3 shrink-0 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold cursor-pointer"
                                                >
                                                    ...
                                                </Button>
                                            )}
                                        </div>
                                        {touched.formula && errors.formula && (
                                            <span className="text-xs text-red-500">{errors.formula}</span>
                                        )}
                                    </div>

                                    {/* Salary Head */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Salary Head <span className="text-red-500">*</span>
                                        </Label>
                                        <Select
                                            value={values.salaryHead}
                                            onValueChange={(val) => setFieldValue("salaryHead", val)}
                                            disabled={isViewMode}
                                        >
                                            <SelectTrigger size="lg" className={`h-10 w-full rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                                                <SelectValue placeholder="Select Salary Head" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SALARY_HEAD_OPTIONS.map((opt) => (
                                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {touched.salaryHead && errors.salaryHead && (
                                            <span className="text-xs text-red-500">{errors.salaryHead}</span>
                                        )}
                                    </div>

                                    {/* Grade */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Grade <span className="text-red-500">*</span>
                                        </Label>
                                        <Select
                                            value={values.grade}
                                            onValueChange={(val) => setFieldValue("grade", val)}
                                            disabled={isViewMode}
                                        >
                                            <SelectTrigger size="lg" className={`h-10 w-full rounded-lg shadow-none border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}>
                                                <SelectValue placeholder="Select Grade" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {GRADE_OPTIONS.map((opt) => (
                                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {touched.grade && errors.grade && (
                                            <span className="text-xs text-red-500">{errors.grade}</span>
                                        )}
                                    </div>

                                    {/* Minimum limit */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label htmlFor="minLimit" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Minimum limit <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="minLimit"
                                            type="number"
                                            step="0.01"
                                            name="minLimit"
                                            placeholder="Enter minimum limit"
                                            value={values.minLimit}
                                            onChange={(e) =>
                                                setFieldValue("minLimit", e.target.value === "" ? "" : Number(e.target.value))
                                            }
                                            onBlur={handleBlur}
                                            disabled={isViewMode}
                                            className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                        />
                                        {touched.minLimit && errors.minLimit && (
                                            <span className="text-xs text-red-500">{errors.minLimit}</span>
                                        )}
                                    </div>

                                    {/* Maximum limit */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label htmlFor="maxLimit" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Maximum limit <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="maxLimit"
                                            type="number"
                                            step="0.01"
                                            name="maxLimit"
                                            placeholder="Enter maximum limit"
                                            value={values.maxLimit}
                                            onChange={(e) =>
                                                setFieldValue("maxLimit", e.target.value === "" ? "" : Number(e.target.value))
                                            }
                                            onBlur={handleBlur}
                                            disabled={isViewMode}
                                            className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                        />
                                        {touched.maxLimit && errors.maxLimit && (
                                            <span className="text-xs text-red-500">{errors.maxLimit}</span>
                                        )}
                                    </div>

                                    {/* Percentage (%) */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label htmlFor="percentage" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Percentage(%) <span className="text-red-500">*</span>
                                        </Label>
                                        <InputGroup className="h-10">
                                            <InputGroupInput
                                                id="percentage"
                                                type="number"
                                                step="0.01"
                                                name="percentage"
                                                placeholder="Enter percentage"
                                                value={values.percentage}
                                                onChange={(e) =>
                                                    setFieldValue("percentage", e.target.value === "" ? "" : Number(e.target.value))
                                                }
                                                onBlur={handleBlur}
                                                disabled={isViewMode}
                                                className={`text-xs ${READONLY_CONTROL_CLASS}`}
                                            />
                                            <InputGroupAddon align="inline-end">
                                                <InputGroupText className="text-xs font-semibold">%</InputGroupText>
                                            </InputGroupAddon>
                                        </InputGroup>
                                        {touched.percentage && errors.percentage && (
                                            <span className="text-xs text-red-500">{errors.percentage}</span>
                                        )}
                                    </div>

                                    {/* Metro City */}
                                    <div className="col-span-12 md:col-span-4 space-y-2">
                                        <Label htmlFor="metroCity" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Metro City
                                        </Label>
                                        <Input
                                            id="metroCity"
                                            name="metroCity"
                                            placeholder="Enter metro city"
                                            value={values.metroCity}
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            disabled={isViewMode}
                                            className={`h-10 border-slate-200 dark:border-slate-800 text-xs dark:text-white ${READONLY_CONTROL_CLASS}`}
                                        />
                                    </div>

                                    {/* Active Switch */}
                                    <div className="col-span-6 md:col-span-2 space-y-2">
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

                                    {/* Branch Wise Checkbox */}
                                    <div className="col-span-6 md:col-span-2 space-y-2">
                                        <Label htmlFor="branchWise" className="text-[13px] font-bold text-slate-700 dark:text-slate-300">
                                            Branch Wise
                                        </Label>
                                        <div className="h-10 flex items-center">
                                            <Checkbox
                                                id="branchWise"
                                                checked={values.branchWise}
                                                onCheckedChange={(checked) => setFieldValue("branchWise", Boolean(checked))}
                                                disabled={isViewMode}
                                                className="h-5 w-5 border-gray-300 rounded data-[state=checked]:bg-theme data-[state=checked]:border-theme"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <FormulaBuilderDialog
                            open={formulaDialogOpen}
                            onOpenChange={setFormulaDialogOpen}
                            initialFormula={values.formula}
                            readOnly={isViewMode}
                            onApply={(nextFormula) => setFieldValue("formula", nextFormula)}
                        />
                    </Form>
                )}
            </Formik>
        </div>
    );
}
