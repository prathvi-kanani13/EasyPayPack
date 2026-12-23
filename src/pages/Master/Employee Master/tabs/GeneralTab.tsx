import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { User, MapPin, CheckSquare, Search, Calendar, Heart, Shield, Landmark, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FamilyDetailsDialog } from "./FamilyDetailsDialog";
import { TrainingDetailsDialog, type TrainingDetail } from "./TrainingDetailsDialog";
import { TransferDetailsDialog, type TransferDetail } from "./TransferDetailsDialog";
import { KYCDocumentDialog, type KYCDocument } from "./KYCDocumentDialog";
import { ExperienceDialog, type ExperienceDetail } from "./ExperienceDialog";
import { SuretyDetailsDialog, type SuretyDetail } from "./SuretyDetailsDialog";
import { TargetDetailsDialog, type TargetDetail } from "./TargetDetailsDialog";
import { ExamDetailsDialog, type ExamDetail } from "./ExamDetailsDialog";
import { PolicyDetailsDialog, type PolicyDetail } from "./PolicyDetailsDialog";
import { PromotionDetailsDialog, type PromotionDetail } from "./PromotionDetailsDialog";
import { AppreciationDetailsDialog, type AppreciationDetail } from "./AppreciationDetailsDialog";
import { MoreDetailsDialog, type MoreDetail } from "./MoreDetailsDialog";
import { OtherDetailsDialog, type OtherDetail } from "./OtherDetailsDialog";
import { AssetEntryDialog, type AssetEntry } from "./AssetEntryDialog";
import { useLayoutWidth } from "@/layout/Layout";
import { type Employee } from "../employeeStore";

interface GeneralTabProps {
  employee?: Employee;
  readOnly?: boolean;
  onEmployeeDraftChange?: (updates: Partial<Employee>) => void;
}

const READONLY_CONTROL_CLASS =
  "disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:text-gray-800 dark:disabled:text-gray-200 disabled:cursor-default disabled:select-none disabled:caret-transparent";

function buildInitialFormValues(employee?: Employee): Record<string, string> {
  if (!employee) return {};
  const parts = employee.name.trim().split(/\s+/).filter(Boolean);
  const firstname = parts[0] || "";
  const middlename = parts.length > 2 ? parts.slice(1, -1).join(" ") : "";
  const surname = parts.length > 1 ? parts[parts.length - 1] : "";

  return {
    empCode: employee.code || "",
    firstname,
    middlename,
    surname,
    emailId: employee.email || "",
    gender: (employee.gender || "").toLowerCase(),
    bloodGrp: (employee.bloodGroup || "").toLowerCase(),
    current_city: employee.location || "",
    current_mobile: employee.mobile || "",
  };
}

export default function GeneralTab({ employee, readOnly = false, onEmployeeDraftChange }: GeneralTabProps) {

  const width = useLayoutWidth();

  const breakPoints = {
    md: 720,
    xl: 1300
  };

  const isMd = width >= breakPoints.md;
  const isXl = width >= breakPoints.xl;

  const [activeInfoTab, setActiveInfoTab] = useState("family");
  const [formValues, setFormValues] = useState<Record<string, string>>(() =>
    buildInitialFormValues(employee)
  );
  const [dateValues, setDateValues] = useState<Record<string, string>>(() =>
    employee?.doj ? { doj: employee.doj } : ({} as Record<string, string>)
  );
  const [checkboxValues, setCheckboxValues] = useState<Record<string, boolean>>({});
  const [sameAsCurrent, setSameAsCurrent] = useState(false);

  const notifyEmployeeChange = (
    nextForm: Record<string, string>,
    nextDates: Record<string, string>
  ) => {
    if (!onEmployeeDraftChange) return;
    const fullName = [nextForm.firstname, nextForm.middlename, nextForm.surname]
      .filter((p) => p && p.trim())
      .join(" ");
    onEmployeeDraftChange({
      ...(nextForm.empCode ? { code: nextForm.empCode } : {}),
      ...(fullName ? { name: fullName } : {}),
      ...(nextForm.emailId !== undefined ? { email: nextForm.emailId } : {}),
      ...(nextForm.current_mobile !== undefined ? { mobile: nextForm.current_mobile } : {}),
      ...(nextForm.current_city !== undefined ? { location: nextForm.current_city } : {}),
      ...(nextDates.doj !== undefined ? { doj: nextDates.doj } : {}),
      ...(nextForm.gender
        ? { gender: nextForm.gender.charAt(0).toUpperCase() + nextForm.gender.slice(1) }
        : {}),
      ...(nextForm.bloodGrp ? { bloodGroup: nextForm.bloodGrp.toUpperCase() } : {}),
    });
  };

  const handleFieldChange = (key: string, value: string) => {
    const nextForm = { ...formValues, [key]: value };
    setFormValues(nextForm);
    notifyEmployeeChange(nextForm, dateValues);
  };

  const handleDateChange = (key: string, value: string) => {
    const nextDates = { ...dateValues, [key]: value };
    setDateValues(nextDates);
    notifyEmployeeChange(formValues, nextDates);
  };
  const [isFamilyDialogOpen, setIsFamilyDialogOpen] = useState(false);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() =>
    employee
      ? [
        { id: "1", name: "Rajeshkumar Patel", dob: "12/06/1980", gender: "Male", relation: "Father", occupation: "Retired", workInBank: "No", edpNo: "-", fullname: "Rajeshkumar Patel" },
        { id: "2", name: "Kantaben Patel", dob: "15/08/1982", gender: "Female", relation: "Mother", occupation: "House Wife", workInBank: "No", edpNo: "-", fullname: "Kantaben Patel" },
      ]
      : []
  );
  const [isTrainingDialogOpen, setIsTrainingDialogOpen] = useState(false);
  const [trainingDetails, setTrainingDetails] = useState<TrainingDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          trainingName: "Payroll Compliance & Taxation",
          fromDate: "10-01-2025",
          toDate: "12-01-2025",
          place: "Head Office",
          organizedBy: "HR Department",
          location: "Ahmedabad",
        },
      ]
      : []
  );
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const [transferDetails, setTransferDetails] = useState<TransferDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          fromDate: "01-04-2024",
          toDate: "31-03-2025",
          branch: "Head Office",
          designation: "Senior Software Engineer",
        },
      ]
      : []
  );
  const [isKycDialogOpen, setIsKycDialogOpen] = useState(false);
  const [kycDocuments, setKycDocuments] = useState<KYCDocument[]>(() =>
    employee
      ? [
        {
          id: "1",
          docDate: "01-01-2025",
          docType: "Aadhaar Card",
          expDate: "",
          documentNo: "1234-5678-9012",
          fileName: "",
          fileUrl: "",
          status: "Verified",
          reasonForChange: "-",
          remarks: "Verified at onboarding",
        },
      ]
      : []
  );
  const [isExperienceDialogOpen, setIsExperienceDialogOpen] = useState(false);
  const [experiences, setExperiences] = useState<ExperienceDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          companyName: "Tech Solutions Pvt. Ltd.",
          joiningDate: "01-06-2021",
          leavingDate: "31-12-2023",
          designationAtJoining: "Software Engineer",
          yearsOfService: "2.6",
          fileName: "",
          fileUrl: "",
        },
      ]
      : []
  );
  const [isSuretyDialogOpen, setIsSuretyDialogOpen] = useState(false);
  const [suretyDetails, setSuretyDetails] = useState<SuretyDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          employee: "Rohan Mehta",
          suretyDate: "15-02-2025",
          installmentAmount: "5000",
          remarks: "Verified surety record",
        },
      ]
      : []
  );
  const [isTargetDialogOpen, setIsTargetDialogOpen] = useState(false);
  const [targetDetails, setTargetDetails] = useState<TargetDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          active: true,
          fromDate: "01-04-2025",
          toDate: "31-03-2026",
          targetAmount: "0.04",
          achievedAmount: "0.04",
        },
      ]
      : []
  );
  const [isExamDialogOpen, setIsExamDialogOpen] = useState(false);
  const [examDetails, setExamDetails] = useState<ExamDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          examName: "B.Tech",
          stream: "Computer Science",
          passingYear: "2020",
          universityBoard: "Gujarat Technological University",
          location: "Ahmedabad",
          examClass: "First Class",
          achieved: "8.2 CGPA",
          fileName: "",
          fileUrl: "",
        },
      ]
      : []
  );
  const [isPolicyDialogOpen, setIsPolicyDialogOpen] = useState(false);
  const [policyDetails, setPolicyDetails] = useState<PolicyDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          edilNo: "EDIL-1024",
          edilPolicyNo: "EDLP-90871",
          licNo: "LIC-445210",
          licPolicyNo: "LICP-774120",
          gratuityNo: "GRT-3091",
          gratuityPolicyNo: "GRTP-55820",
        },
      ]
      : []
  );
  const [isPromotionDialogOpen, setIsPromotionDialogOpen] = useState(false);
  const [promotionDetails, setPromotionDetails] = useState<PromotionDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          fromDate: "01-04-2024",
          toDate: "31-03-2025",
          branch: "Head Office",
          designation: "Senior Software Engineer",
          department: "Engineering",
        },
      ]
      : []
  );
  const [isAppreciationDialogOpen, setIsAppreciationDialogOpen] = useState(false);
  const [appreciationDetails, setAppreciationDetails] = useState<AppreciationDetail[]>(() =>
    employee
      ? [
        {
          id: "1",
          letterNo: "APP-2025-01",
          letterDate: "15-03-2025",
          remarks: "Outstanding project delivery",
        },
      ]
      : []
  );
  const [isMoreDetailDialogOpen, setIsMoreDetailDialogOpen] = useState(false);
  const [moreDetail, setMoreDetail] = useState<MoreDetail>(() => ({
    previousCompanyName: "",
    previousCompanyAdd: "",
    experienceFrom: "",
    expTo: "",
    experienceInYear: employee ? "0.0" : "",
    previousDesignation: "",
    dispensary: "",
    educationalQualification: "",
    otherEduQualification: "",
    otherEarning: "",
    ifscCode: "",
    motherTongue: "",
    identificationMark: "",
    oldName: "",
    marriageDate: "",
    provisionalId: "",
    transportAllAmount: employee ? "0.00" : "",
    hraAccommodation: false,
    promotionDate: "",
    authSignatoryCode: "",
    sanctionedAuth1: employee ? "RITESH PRASAD" : "",
    appraisalLevel: "",
    sanctionedAuth2: "",
    referenceBy: "",
    authorizedBy: "",
    reportingPerson: "",
    probationNoticeDays: "",
    probationPeriod: "",
    noticePeriod: "",
  }));
  const [isOtherDetailDialogOpen, setIsOtherDetailDialogOpen] = useState(false);
  const [otherDetail, setOtherDetail] = useState<OtherDetail>({
    nextIncreDate: "",
    stagnantCounter: "",
    currentBasic: "",
    ltcDate: "",
  });
  const [isAssetDialogOpen, setIsAssetDialogOpen] = useState(false);
  const [assetEntries, setAssetEntries] = useState<AssetEntry[]>(() =>
    employee
      ? [
        {
          id: "1",
          status: "In Use",
          assetName: "Laptop - Dell Latitude",
          issueDate: "10-01-2025",
          receiveDate: "",
          remarks: "Issued on joining",
        },
      ]
      : []
  );

  const additionalInfoPills = [
    { id: "family", label: "Family Details" },
    { id: "training", label: "Training Details" },
    { id: "transfer", label: "Transfer Detail" },
    { id: "kyc", label: "KYC Document" },
    { id: "experience", label: "Experience" },
    { id: "surety", label: "Surety" },
    { id: "target", label: "Target" },
    { id: "exam", label: "Exam Details" },
    { id: "policy", label: "Policy Details" },
    { id: "promotion", label: "Promotion" },
    { id: "appreciation", label: "Appreciation" },
    { id: "moredetail", label: "More Detail" },
    { id: "otherdetail", label: "Other Detail" },
    { id: "assetentry", label: "Asset Entry" },
  ];

  interface FamilyMember {
    id: string;
    name: string;
    dob: string;
    gender: string;
    relation: string;
    occupation: string;
    workInBank: string;
    edpNo: string;
    fullname: string;
  }

  const allowances = [
    { id: "allow_pf", label: "PF", defaultChecked: true },
    { id: "allow_bonus", label: "Bonus" },
    { id: "allow_authorized", label: "Authorized By" },
    { id: "allow_welfare", label: "Welfare Fund", defaultChecked: true },
    { id: "allow_esi", label: "ESI" },
    { id: "allow_carryforward", label: "Carry Forward", defaultChecked: true },
    { id: "allow_closing", label: "Closing Allow", defaultChecked: true },
    { id: "allow_ptax", label: "PTAX", defaultChecked: true },
    { id: "allow_vpf", label: "VPF" },
    { id: "allow_gratuity", label: "Gratuity", defaultChecked: true },
    { id: "allow_leave", label: "Leave" },
    { id: "allow_bepf", label: "B.E. PF", defaultChecked: true },
    { id: "allow_owner", label: "Owner Residence", defaultChecked: true },
    { id: "allow_pension", label: "P.F. Pension", defaultChecked: true },
    { id: "allow_hra", label: "HRA", defaultChecked: true },
    { id: "allow_cca", label: "CCA" },
    { id: "allow_da", label: "D.A", defaultChecked: true },
    { id: "allow_higher", label: "Higher Pension" },
    { id: "allow_hold", label: "Increment on Hold" },
    { id: "allow_language", label: "Language Known", defaultChecked: true },
  ];

  const addressFields = [
    { key: "add1", type: "textArea", label: "Add.1*", placeholder: "Enter Address Line 1" },
    { key: "add2", type: "textArea", label: "Add.2", placeholder: "Enter Address Line 2" },
    { key: "area", type: "input", label: "Area", placeholder: "Enter Area" },
    { key: "pin", type: "input", label: "Pin", placeholder: "Enter Pin Code" },
    { key: "city", type: "input", label: "City", placeholder: "Enter City" },
    { key: "state", type: "select", label: "State", options: ["delhi"] },
    { key: "country", type: "select", label: "Country", options: ["india"] },
    { key: "nativePlace", type: "input", label: "Native Place", placeholder: "Enter Native Place" },
    { key: "mobile", type: "input", label: "Mobile", placeholder: "Enter Mobile" },
    { key: "tel", type: "input", label: "Tel. No.", placeholder: "Enter Tel. No." },
  ];

  interface FieldConfig {
    key: string;
    type: "text" | "number" | "email" | "date" | "checkbox" | "select" | "empty";
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    colSpan?: number;
    options?: string[];
    defaultValue?: string;
    defaultChecked?: boolean;
    className?: string;
    labelInline?: boolean;
  }

  interface FieldGroup {
    title: string;
    icon: any;
    fields: FieldConfig[];
  }

  const fieldGroups: FieldGroup[] = [
    {
      title: "Primary Information",
      icon: User,
      fields: [
        { key: "empCode", type: "text", label: "Employee Code*", placeholder: "Auto Generate", disabled: true, className: "bg-gray-50 dark:bg-zinc-900" },
        { key: "salutation", type: "select", label: "Salutation*", placeholder: "Select Salutation", options: ["mr", "ms", "shree", "miss"] },
        { key: "firstname", type: "text", label: "Firstname*", placeholder: "Enter first name" },
        { key: "middlename", type: "text", label: "Middlename", placeholder: "Enter middle name" },
        { key: "surname", type: "text", label: "Surname*", placeholder: "Enter surname" },
        { key: "edpNo", type: "text", label: "EDP No*", placeholder: "Enter EDP No" },
        { key: "refId", type: "text", label: "Ref. id.*", placeholder: "Enter Ref ID" },
        { key: "petname", type: "text", label: "Petname", placeholder: "Enter Petname" },
        { key: "emailId", type: "email", label: "Email Id.", placeholder: "Enter Email" },
      ]
    },
    {
      title: "Personal & Demographic Details",
      icon: Heart,
      fields: [
        { key: "dob", type: "date", label: "Date of Birth*" },
        { key: "age", type: "number", label: "Age", placeholder: "Enter Age" },
        { key: "gender", type: "select", label: "Gender*", placeholder: "Select Gender", options: ["male", "female", "other"] },
        { key: "bloodGrp", type: "select", label: "Blood Grp.*", placeholder: "Select Blood Group", options: ["a+", "a-", "b+", "b-", "o+", "o-", "ab+", "ab-"] },
        { key: "maritalStatus", type: "select", label: "Marital Status*", placeholder: "Select Marital Status", options: ["single", "married", "divorced"] },
        { key: "nationality", type: "select", label: "Nationality*", placeholder: "Select Nationality", options: ["indian"] },
        { key: "religion", type: "text", label: "Religion", placeholder: "Enter Religion" },
        { key: "caste", type: "select", label: "Caste*", placeholder: "Select Caste", options: ["general", "obc", "sc", "st"] },
        { key: "placeOfBirth", type: "text", label: "Place Of Birth", placeholder: "Enter Place of Birth" },
      ]
    },
    {
      title: "Dates & Milestones",
      icon: Calendar,
      fields: [
        { key: "doj", type: "date", label: "Date of Joining*" },
        { key: "confirmDt", type: "date", label: "Confirm. Dt." },
        { key: "probationDt", type: "date", label: "Probation Dt." },
        { key: "probationEnd", type: "date", label: "Probation End Dt." },
        { key: "retireDate", type: "date", label: "Retire. Date" },
      ]
    },
    {
      title: "Bank Account Details",
      icon: Landmark,
      fields: [
        { key: "bankName", type: "text", label: "Bank Name", placeholder: "Enter Bank Name" },
        { key: "bankAc", type: "text", label: "Bank A/c. No*", placeholder: "Enter Bank Account No" },
        { key: "acName", type: "text", label: "A/c. Name", placeholder: "Enter Account Name" },
        { key: "customerId", type: "text", label: "Customer Id", placeholder: "Enter Customer ID" },
      ]
    },
    {
      title: "Statutory & Identity Documents",
      icon: Shield,
      fields: [
        { key: "panNo", type: "text", label: "PAN No.*", placeholder: "Enter PAN No" },
        { key: "pfNumber", type: "text", label: "PF Number*", placeholder: "Enter PF Number" },
        { key: "pfDate", type: "date", label: "PF Date" },
        { key: "esiNumber", type: "text", label: "ESI Number", placeholder: "Enter ESI Number" },
        { key: "tdsMethod", type: "select", label: "TDS_Method", placeholder: "Select TDS Method", options: ["old", "new"] },
      ]
    },
    {
      title: "Preferences & Options",
      icon: Settings,
      fields: [
        { key: "handiDepe", type: "checkbox", label: "Handi. Depe.", labelInline: true },
        { key: "iCardIssued", type: "checkbox", label: "I-Card Issued", defaultChecked: true, labelInline: true },
      ]
    }
  ];

  const getOptionLabel = (val: string) => {
    if (val === "mr") return "Mr.";
    if (val === "ms") return "Ms.";
    if (val === "shree") return "Shree";
    if (val === "miss") return "Miss.";
    return val.toUpperCase();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">

      {/* LEFT CONTAINER (Spans 2 columns) */}
      <div className="lg:col-span-2 flex flex-col gap-4">

        {/* Card 1: Personal Information */}
        <Card className="p-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
          <div className="flex items-center gap-2.5 mb-6 border-b pb-4">
            <div className="p-1.5 bg-theme/10 rounded-lg">
              <User className="w-5 h-5 text-theme" />
            </div>
            <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
              Personal Information
            </h2>
          </div>

          <div className="space-y-8">
            {fieldGroups.map((group, groupIdx) => {
              const GroupIcon = group.icon;
              return (
                <div key={groupIdx} className="space-y-4">
                  {/* Group Header */}
                  <div className="flex items-center gap-2 border-b dark:border-zinc-800 pb-2 mb-1">
                    <div className="p-1 bg-theme/5 rounded">
                      <GroupIcon className="w-4 h-4 text-theme" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      {group.title}
                    </h3>
                  </div>

                  {/* 5-Column Responsive Grid for fields in group */}
                  <div className={`grid grid-cols-1 sm:grid-cols-2 ${isMd ? "md:grid-cols-3" : ""} ${isXl ? "xl:grid-cols-4" : ""} gap-x-4 gap-y-4`}>
                    {group.fields.map((field) => {
                      if (field.type === "empty") {
                        return <div key={field.key} className="hidden xl:block"></div>;
                      }

                      const isColSpan2 = field.colSpan === 2;

                      return (
                        <div
                          key={field.key}
                          className={`flex flex-col gap-1.5 ${isColSpan2 ? "xl:col-span-2" : ""}`}
                        >
                          {field.type === "checkbox" ? (
                            field.labelInline ? (
                              <div className="flex flex-col gap-2 justify-end pb-1 h-full">
                                <div className="flex items-center gap-2">
                                  <Checkbox
                                    id={field.key}
                                    checked={checkboxValues[field.key] ?? Boolean(field.defaultChecked)}
                                    onCheckedChange={(checked) =>
                                      setCheckboxValues((prev) => ({ ...prev, [field.key]: Boolean(checked) }))
                                    }
                                    disabled={readOnly || field.disabled}
                                    className="w-4 h-4 border-gray-300 rounded"
                                  />
                                  <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-300 leading-none">{field.label}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-2 justify-end pb-1 h-full">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">{field.label}</Label>
                                <Checkbox
                                  id={field.key}
                                  checked={checkboxValues[field.key] ?? Boolean(field.defaultChecked)}
                                  onCheckedChange={(checked) =>
                                    setCheckboxValues((prev) => ({ ...prev, [field.key]: Boolean(checked) }))
                                  }
                                  disabled={readOnly || field.disabled}
                                  className="w-5 h-5 border-gray-300 rounded"
                                />
                              </div>
                            )
                          ) : (
                            <>
                              <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                {field.label}
                              </Label>

                              {field.type === "select" ? (
                                <Select
                                  value={formValues[field.key] ?? field.defaultValue ?? ""}
                                  onValueChange={(val) => handleFieldChange(field.key, val)}
                                  disabled={readOnly || field.disabled}
                                >
                                  <SelectTrigger className={`w-full rounded-lg shadow-none ${READONLY_CONTROL_CLASS}`}>
                                    <SelectValue placeholder={field.placeholder} />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {field.options?.map((opt) => (
                                      <SelectItem key={opt} value={opt}>
                                        {getOptionLabel(opt)}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : field.type === "date" ? (
                                <DatePickerInput
                                  value={dateValues[field.key] || ""}
                                  onChange={(val) => handleDateChange(field.key, val)}
                                  placeholder={field.placeholder}
                                  className={`w-full ${READONLY_CONTROL_CLASS} ${field.className || ""}`}
                                  disabled={readOnly || field.disabled}
                                />
                              ) : (
                                <Input
                                  type={field.type}
                                  value={formValues[field.key] ?? ""}
                                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                                  placeholder={field.placeholder}
                                  disabled={readOnly || field.disabled}
                                  className={`${READONLY_CONTROL_CLASS} ${field.className || ""}`}
                                />
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Card 2: Allowances & Deductions */}
        <Card className="p-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
          <div className="flex items-center gap-2.5 mb-2 border-b pb-4">
            <div className="p-1.5 bg-theme/10 rounded-lg">
              <CheckSquare className="w-5 h-5 text-theme" />
            </div>
            <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
              Allowances & Deductions
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-7 gap-4">
            {allowances.map((a) => (
              <div key={a.id} className="flex items-center gap-2">
                <Checkbox
                  id={a.id}
                  checked={checkboxValues[a.id] ?? Boolean(a.defaultChecked)}
                  onCheckedChange={(checked) =>
                    setCheckboxValues((prev) => ({ ...prev, [a.id]: Boolean(checked) }))
                  }
                  disabled={readOnly}
                  className="w-4 h-4"
                />
                <Label htmlFor={a.id} className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">{a.label}</Label>
              </div>
            ))}
          </div>
        </Card>

      </div>

      {/* RIGHT CONTAINER (Spans 1 column) */}
      <div className="flex flex-col gap-4">

        {/* Card 3: Current Address */}
        <Card className="p-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
          <div className="flex items-center justify-between mb-2 border-b pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-theme/10 rounded-lg">
                <MapPin className="w-5 h-5 text-theme" />
              </div>
              <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
                Current Address
              </h2>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              {addressFields.map((f) => {
                const isTextArea = f.type === "textArea";
                const fieldKey = `current_${f.key}`;
                return (
                  <div key={f.key} className={`flex flex-col gap-1.5 ${isTextArea ? "col-span-2" : ""}`}>
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">{f.label}</Label>
                    {f.type === "input" ? (
                      <Input
                        value={formValues[fieldKey] ?? ""}
                        onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                        placeholder={f.placeholder}
                        disabled={readOnly}
                        className={READONLY_CONTROL_CLASS}
                      />
                    ) : f.type === "textArea" ? (
                      <Textarea
                        value={formValues[fieldKey] ?? ""}
                        onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                        placeholder={f.placeholder}
                        disabled={readOnly}
                        className={`min-h-[80px] resize-none ${READONLY_CONTROL_CLASS}`}
                      />
                    ) : (
                      <Select
                        value={formValues[fieldKey] ?? ""}
                        onValueChange={(val) => handleFieldChange(fieldKey, val)}
                        disabled={readOnly}
                      >
                        <SelectTrigger className={`w-full rounded-lg shadow-none ${READONLY_CONTROL_CLASS}`}>
                          <SelectValue placeholder={`Select ${f.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {f.options?.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Card 4: Permanent Address */}
        <Card className="p-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
          <div className="flex items-center justify-between mb-2 border-b pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-theme/10 rounded-lg">
                <MapPin className="w-5 h-5 text-theme" />
              </div>
              <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
                Permanent Address
              </h2>
            </div>
          </div>

          <div className="flex flex-col gap-4">

            <div className="flex items-center gap-2 pb-2">
              <Checkbox
                id="sameAsPermanent"
                checked={sameAsCurrent}
                onCheckedChange={(checked) => setSameAsCurrent(Boolean(checked))}
                disabled={readOnly}
                className="w-4 h-4 border-gray-300 rounded"
              />
              <Label htmlFor="sameAsPermanent" className="text-sm font-semibold text-gray-600 dark:text-gray-300 cursor-pointer">Same as Current Address</Label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {addressFields.map((f) => {
                const isTextArea = f.type === "textArea";
                const fieldKey = `perm_${f.key}`;
                const value = sameAsCurrent
                  ? (formValues[`current_${f.key}`] ?? "")
                  : (formValues[fieldKey] ?? "");
                return (
                  <div key={f.key} className={`flex flex-col gap-1.5 ${isTextArea ? "col-span-2" : ""}`}>
                    <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">{f.label}</Label>
                    {f.type === "input" ? (
                      <Input
                        value={value}
                        onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                        placeholder={f.placeholder}
                        disabled={readOnly || sameAsCurrent}
                        className={READONLY_CONTROL_CLASS}
                      />
                    ) : f.type === "textArea" ? (
                      <Textarea
                        value={value}
                        onChange={(e) => handleFieldChange(fieldKey, e.target.value)}
                        placeholder={f.placeholder}
                        disabled={readOnly || sameAsCurrent}
                        className={`min-h-[80px] resize-none ${READONLY_CONTROL_CLASS}`}
                      />
                    ) : (
                      <Select
                        value={value}
                        onValueChange={(val) => handleFieldChange(fieldKey, val)}
                        disabled={readOnly || sameAsCurrent}
                      >
                        <SelectTrigger className={`w-full rounded-lg shadow-none ${READONLY_CONTROL_CLASS}`}>
                          <SelectValue placeholder={`Select ${f.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {f.options?.map((opt) => (
                            <SelectItem key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Card 5: Additional Information */}
        <Card className="p-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
          <div className="flex items-center gap-2.5 mb-2 border-b pb-4">
            <div className="p-1.5 bg-theme/10 rounded-lg">
              <Search className="w-5 h-5 text-theme" />
            </div>
            <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
              Additional Information
            </h2>
          </div>

          {/* Interactive flex-wrap layout for pills */}
          <div className="flex flex-wrap gap-2">
            {additionalInfoPills.map((pill) => {
              const isActive = activeInfoTab === pill.id;
              return (
                <Button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setActiveInfoTab(pill.id);
                    if (pill.id === "family") {
                      setIsFamilyDialogOpen(true);
                    } else if (pill.id === "training") {
                      setIsTrainingDialogOpen(true);
                    } else if (pill.id === "transfer") {
                      setIsTransferDialogOpen(true);
                    } else if (pill.id === "kyc") {
                      setIsKycDialogOpen(true);
                    } else if (pill.id === "experience") {
                      setIsExperienceDialogOpen(true);
                    } else if (pill.id === "surety") {
                      setIsSuretyDialogOpen(true);
                    } else if (pill.id === "target") {
                      setIsTargetDialogOpen(true);
                    } else if (pill.id === "exam") {
                      setIsExamDialogOpen(true);
                    } else if (pill.id === "policy") {
                      setIsPolicyDialogOpen(true);
                    } else if (pill.id === "promotion") {
                      setIsPromotionDialogOpen(true);
                    } else if (pill.id === "appreciation") {
                      setIsAppreciationDialogOpen(true);
                    } else if (pill.id === "moredetail") {
                      setIsMoreDetailDialogOpen(true);
                    } else if (pill.id === "otherdetail") {
                      setIsOtherDetailDialogOpen(true);
                    } else if (pill.id === "assetentry") {
                      setIsAssetDialogOpen(true);
                    }
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border text-center transition-all cursor-pointer ${isActive
                    ? "bg-theme border-theme text-white shadow-sm"
                    : "bg-gray-50 dark:bg-zinc-900 hover:bg-gray-100 dark:hover:bg-zinc-800 border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-300"
                    }`}
                >
                  {pill.label}
                </Button>
              );
            })}
          </div>
        </Card>

      </div>

      <FamilyDetailsDialog
        open={isFamilyDialogOpen}
        onOpenChange={setIsFamilyDialogOpen}
        members={familyMembers}
        onSave={(members) => {
          setFamilyMembers(members);
          setIsFamilyDialogOpen(false);
        }}
      />

      <TrainingDetailsDialog
        open={isTrainingDialogOpen}
        onOpenChange={setIsTrainingDialogOpen}
        trainings={trainingDetails}
        onSave={(trainings) => {
          setTrainingDetails(trainings);
          setIsTrainingDialogOpen(false);
        }}
      />

      <TransferDetailsDialog
        open={isTransferDialogOpen}
        onOpenChange={setIsTransferDialogOpen}
        transfers={transferDetails}
        onSave={(transfers) => {
          setTransferDetails(transfers);
          setIsTransferDialogOpen(false);
        }}
      />

      <KYCDocumentDialog
        open={isKycDialogOpen}
        onOpenChange={setIsKycDialogOpen}
        documents={kycDocuments}
        onSave={(documents) => {
          setKycDocuments(documents);
          setIsKycDialogOpen(false);
        }}
      />

      <ExperienceDialog
        open={isExperienceDialogOpen}
        onOpenChange={setIsExperienceDialogOpen}
        experiences={experiences}
        onSave={(items) => {
          setExperiences(items);
          setIsExperienceDialogOpen(false);
        }}
      />

      <SuretyDetailsDialog
        open={isSuretyDialogOpen}
        onOpenChange={setIsSuretyDialogOpen}
        sureties={suretyDetails}
        onSave={(items) => {
          setSuretyDetails(items);
          setIsSuretyDialogOpen(false);
        }}
      />

      <TargetDetailsDialog
        open={isTargetDialogOpen}
        onOpenChange={setIsTargetDialogOpen}
        targets={targetDetails}
        onSave={(items) => {
          setTargetDetails(items);
          setIsTargetDialogOpen(false);
        }}
      />

      <ExamDetailsDialog
        open={isExamDialogOpen}
        onOpenChange={setIsExamDialogOpen}
        exams={examDetails}
        onSave={(items) => {
          setExamDetails(items);
          setIsExamDialogOpen(false);
        }}
      />

      <PolicyDetailsDialog
        open={isPolicyDialogOpen}
        onOpenChange={setIsPolicyDialogOpen}
        policies={policyDetails}
        onSave={(items) => {
          setPolicyDetails(items);
          setIsPolicyDialogOpen(false);
        }}
      />

      <PromotionDetailsDialog
        open={isPromotionDialogOpen}
        onOpenChange={setIsPromotionDialogOpen}
        promotions={promotionDetails}
        onSave={(items) => {
          setPromotionDetails(items);
          setIsPromotionDialogOpen(false);
        }}
      />

      <AppreciationDetailsDialog
        open={isAppreciationDialogOpen}
        onOpenChange={setIsAppreciationDialogOpen}
        appreciations={appreciationDetails}
        onSave={(items) => {
          setAppreciationDetails(items);
          setIsAppreciationDialogOpen(false);
        }}
      />

      <MoreDetailsDialog
        open={isMoreDetailDialogOpen}
        onOpenChange={setIsMoreDetailDialogOpen}
        moreDetail={moreDetail}
        onSave={(detail) => {
          setMoreDetail(detail);
          setIsMoreDetailDialogOpen(false);
        }}
      />

      <OtherDetailsDialog
        open={isOtherDetailDialogOpen}
        onOpenChange={setIsOtherDetailDialogOpen}
        otherDetail={otherDetail}
        onSave={(detail) => {
          setOtherDetail(detail);
          setIsOtherDetailDialogOpen(false);
        }}
      />

      <AssetEntryDialog
        open={isAssetDialogOpen}
        onOpenChange={setIsAssetDialogOpen}
        assets={assetEntries}
        onSave={(items) => {
          setAssetEntries(items);
          setIsAssetDialogOpen(false);
        }}
      />

    </div>
  );
}
