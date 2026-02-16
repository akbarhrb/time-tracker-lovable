import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, Upload, FileSpreadsheet, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import { Client, Project, Region, AccountingStandard, ProjectType } from "@/types";

interface BulkImportProps {
  language: "en" | "ar";
  onImportClients: (clients: Omit<Client, "id" | "projects">[]) => void;
  onImportProjects: (projects: Omit<Project, "id" | "actualHours" | "progress" | "status">[]) => void;
  existingClients: Client[];
}

interface ValidationResult {
  row: number;
  data: Record<string, string>;
  errors: string[];
  valid: boolean;
}

const VALID_REGIONS: Region[] = ["central", "eastern", "western", "northern", "southern"];
const VALID_STANDARDS: AccountingStandard[] = ["IFRS", "GAAP", "SOCPA", "Other"];
const VALID_PROJECT_TYPES: ProjectType[] = ["audit", "tax", "feasibility", "advisory", "compliance", "other"];

export const BulkImport = ({ language, onImportClients, onImportProjects, existingClients }: BulkImportProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("clients");
  const [clientResults, setClientResults] = useState<ValidationResult[]>([]);
  const [projectResults, setProjectResults] = useState<ValidationResult[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const text = {
    bulkImport: language === "en" ? "Bulk Import" : "استيراد جماعي",
    downloadTemplate: language === "en" ? "Download Template" : "تحميل القالب",
    uploadFile: language === "en" ? "Upload Excel File" : "رفع ملف إكسل",
    clients: language === "en" ? "Clients" : "العملاء",
    projects: language === "en" ? "Projects" : "المشاريع",
    preview: language === "en" ? "Preview & Validate" : "معاينة وتحقق",
    importAll: language === "en" ? "Import Valid Rows" : "استيراد الصفوف الصالحة",
    row: language === "en" ? "Row" : "صف",
    status: language === "en" ? "Status" : "الحالة",
    errors: language === "en" ? "Errors" : "الأخطاء",
    valid: language === "en" ? "Valid" : "صالح",
    invalid: language === "en" ? "Invalid" : "غير صالح",
    noData: language === "en" ? "Upload an Excel file to preview data" : "ارفع ملف إكسل لمعاينة البيانات",
    close: language === "en" ? "Close" : "إغلاق",
    templateDesc: language === "en" 
      ? "Download the Excel template, fill in your data, then upload it back." 
      : "حمّل قالب الإكسل، املأ بياناتك، ثم ارفعه مرة أخرى.",
    validRows: language === "en" ? "valid" : "صالح",
    invalidRows: language === "en" ? "invalid" : "غير صالح",
    importSuccess: language === "en" ? "Import Successful" : "تم الاستيراد بنجاح",
    importedCount: language === "en" ? "records imported" : "سجل تم استيراده",
  };

  const downloadTemplate = () => {
    const wb = XLSX.utils.book_new();

    // Clients sheet
    const clientHeaders = [
      "Client Name *", "Contact Person", "Email", "Phone",
      "Region * (central/eastern/western/northern/southern)",
      "Industry", "Sub-Activity",
      "Accounting Standards (IFRS/GAAP/SOCPA/Other)"
    ];
    const clientExample = [
      "Acme Corp", "John Doe", "john@acme.com", "+966 50 000 0000",
      "central", "Technology", "Software Development", "IFRS"
    ];
    const clientSheet = XLSX.utils.aoa_to_sheet([clientHeaders, clientExample]);
    clientSheet["!cols"] = clientHeaders.map(() => ({ wch: 28 }));
    XLSX.utils.book_append_sheet(wb, clientSheet, "Clients");

    // Projects sheet
    const projectHeaders = [
      "Project Name *", "Client Name * (must exist)",
      "Project Type (audit/tax/feasibility/advisory/compliance/other)",
      "Financial Year", "Start Date (YYYY-MM-DD)", "End Date (YYYY-MM-DD)",
      "Estimated Hours", "Description"
    ];
    const projectExample = [
      "Annual Audit 2025", "Acme Corp", "audit",
      "2025", "2025-01-01", "2025-12-31", "500", "Full year audit"
    ];
    const projectSheet = XLSX.utils.aoa_to_sheet([projectHeaders, projectExample]);
    projectSheet["!cols"] = projectHeaders.map(() => ({ wch: 30 }));
    XLSX.utils.book_append_sheet(wb, projectSheet, "Projects");

    XLSX.writeFile(wb, "AS_Partners_Import_Template.xlsx");
    toast({
      title: language === "en" ? "Template Downloaded" : "تم تحميل القالب",
      description: language === "en" ? "Fill in the template and upload it back" : "املأ القالب وارفعه مرة أخرى",
    });
  };

  const validateClientRow = (row: Record<string, string>, index: number): ValidationResult => {
    const errors: string[] = [];
    const name = row["Client Name *"]?.trim();
    const region = row["Region * (central/eastern/western/northern/southern)"]?.trim().toLowerCase();
    const standards = row["Accounting Standards (IFRS/GAAP/SOCPA/Other)"]?.trim();

    if (!name) errors.push(language === "en" ? "Client name is required" : "اسم العميل مطلوب");
    if (!region) errors.push(language === "en" ? "Region is required" : "المنطقة مطلوبة");
    else if (!VALID_REGIONS.includes(region as Region)) {
      errors.push(language === "en" ? `Invalid region: ${region}` : `منطقة غير صالحة: ${region}`);
    }
    if (standards && !VALID_STANDARDS.includes(standards as AccountingStandard)) {
      errors.push(language === "en" ? `Invalid accounting standard: ${standards}` : `معيار محاسبي غير صالح: ${standards}`);
    }
    if (name && existingClients.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      errors.push(language === "en" ? "Client already exists" : "العميل موجود بالفعل");
    }

    return { row: index + 2, data: row, errors, valid: errors.length === 0 };
  };

  const validateProjectRow = (row: Record<string, string>, index: number, allClients: string[]): ValidationResult => {
    const errors: string[] = [];
    const name = row["Project Name *"]?.trim();
    const clientName = row["Client Name * (must exist)"]?.trim();
    const projectType = row["Project Type (audit/tax/feasibility/advisory/compliance/other)"]?.trim().toLowerCase();

    if (!name) errors.push(language === "en" ? "Project name is required" : "اسم المشروع مطلوب");
    if (!clientName) errors.push(language === "en" ? "Client name is required" : "اسم العميل مطلوب");
    else if (!allClients.some(c => c.toLowerCase() === clientName.toLowerCase())) {
      errors.push(language === "en" ? `Client "${clientName}" not found` : `العميل "${clientName}" غير موجود`);
    }
    if (projectType && !VALID_PROJECT_TYPES.includes(projectType as ProjectType)) {
      errors.push(language === "en" ? `Invalid project type: ${projectType}` : `نوع مشروع غير صالح: ${projectType}`);
    }

    return { row: index + 2, data: row, errors, valid: errors.length === 0 };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = new Uint8Array(evt.target?.result as ArrayBuffer);
      const wb = XLSX.read(data, { type: "array" });

      // Parse Clients sheet
      const clientSheet = wb.Sheets["Clients"];
      if (clientSheet) {
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(clientSheet, { defval: "" });
        const results = rows.map((row, i) => validateClientRow(row, i));
        setClientResults(results);
      }

      // Parse Projects sheet  
      const projectSheet = wb.Sheets["Projects"];
      if (projectSheet) {
        const rows = XLSX.utils.sheet_to_json<Record<string, string>>(projectSheet, { defval: "" });
        // Include existing + newly valid clients for project validation
        const allClientNames = [
          ...existingClients.map(c => c.name),
          ...(clientResults.filter(r => r.valid).map(r => r.data["Client Name *"]))
        ];
        const results = rows.map((row, i) => validateProjectRow(row, i, allClientNames));
        setProjectResults(results);
      }

      setIsOpen(true);
    };
    reader.readAsArrayBuffer(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImport = () => {
    setImporting(true);
    let importedCount = 0;

    // Import valid clients
    const validClients = clientResults.filter(r => r.valid).map(r => ({
      name: r.data["Client Name *"]?.trim() || "",
      contact: r.data["Contact Person"]?.trim() || "",
      email: r.data["Email"]?.trim() || "",
      phone: r.data["Phone"]?.trim() || "",
      region: (r.data["Region * (central/eastern/western/northern/southern)"]?.trim().toLowerCase() || "central") as Region,
      industry: r.data["Industry"]?.trim() || "",
      subActivity: r.data["Sub-Activity"]?.trim() || "",
      accountingStandards: (r.data["Accounting Standards (IFRS/GAAP/SOCPA/Other)"]?.trim() || "IFRS") as AccountingStandard,
    }));

    if (validClients.length > 0) {
      onImportClients(validClients);
      importedCount += validClients.length;
    }

    // Import valid projects
    const validProjects = projectResults.filter(r => r.valid).map(r => {
      const clientName = r.data["Client Name * (must exist)"]?.trim() || "";
      const client = existingClients.find(c => c.name.toLowerCase() === clientName.toLowerCase());
      return {
        name: r.data["Project Name *"]?.trim() || "",
        clientId: client?.id || "",
        clientName: client?.name || clientName,
        region: (client?.region || "central") as Region,
        projectType: (r.data["Project Type (audit/tax/feasibility/advisory/compliance/other)"]?.trim().toLowerCase() || "other") as ProjectType,
        financialYear: parseInt(r.data["Financial Year"]?.trim() || "") || new Date().getFullYear(),
        startDate: r.data["Start Date (YYYY-MM-DD)"]?.trim() || "",
        endDate: r.data["End Date (YYYY-MM-DD)"]?.trim() || "",
        estimatedHours: parseInt(r.data["Estimated Hours"]?.trim() || "0") || 0,
        description: r.data["Description"]?.trim() || "",
      };
    });

    if (validProjects.length > 0) {
      onImportProjects(validProjects);
      importedCount += validProjects.length;
    }

    toast({
      title: text.importSuccess,
      description: `${importedCount} ${text.importedCount}`,
    });

    setImporting(false);
    setIsOpen(false);
    setClientResults([]);
    setProjectResults([]);
  };

  const validClientCount = clientResults.filter(r => r.valid).length;
  const invalidClientCount = clientResults.filter(r => !r.valid).length;
  const validProjectCount = projectResults.filter(r => r.valid).length;
  const invalidProjectCount = projectResults.filter(r => !r.valid).length;

  const ResultsTable = ({ results }: { results: ValidationResult[] }) => (
    <ScrollArea className="h-[400px]">
      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
          <FileSpreadsheet className="h-12 w-12 mb-3 opacity-50" />
          <p>{text.noData}</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">{text.row}</TableHead>
              <TableHead>{language === "en" ? "Data" : "البيانات"}</TableHead>
              <TableHead className="w-24">{text.status}</TableHead>
              <TableHead>{text.errors}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result, i) => (
              <TableRow key={i} className={result.valid ? "" : "bg-destructive/5"}>
                <TableCell className="font-mono text-sm">{result.row}</TableCell>
                <TableCell>
                  <div className="text-sm max-w-[300px] truncate">
                    {Object.values(result.data).filter(Boolean).slice(0, 3).join(" · ")}
                  </div>
                </TableCell>
                <TableCell>
                  {result.valid ? (
                    <Badge variant="outline" className="text-green-600 border-green-300">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      {text.valid}
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <XCircle className="h-3 w-3 mr-1" />
                      {text.invalid}
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  {result.errors.length > 0 && (
                    <ul className="text-xs text-destructive space-y-0.5">
                      {result.errors.map((err, ei) => (
                        <li key={ei}>• {err}</li>
                      ))}
                    </ul>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </ScrollArea>
  );

  return (
    <>
      <div className="flex gap-2">
        <Button variant="outline" onClick={downloadTemplate} className="gap-2">
          <Download className="h-4 w-4" />
          {text.downloadTemplate}
        </Button>
        <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
          <Upload className="h-4 w-4" />
          {text.uploadFile}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={handleFileUpload}
        />
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              {text.preview}
            </DialogTitle>
            <DialogDescription>{text.templateDesc}</DialogDescription>
          </DialogHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="clients" className="flex-1 gap-2">
                {text.clients}
                {clientResults.length > 0 && (
                  <span className="text-xs">
                    <span className="text-green-600">{validClientCount}</span>
                    {invalidClientCount > 0 && (
                      <span className="text-destructive ml-1">/ {invalidClientCount}</span>
                    )}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="projects" className="flex-1 gap-2">
                {text.projects}
                {projectResults.length > 0 && (
                  <span className="text-xs">
                    <span className="text-green-600">{validProjectCount}</span>
                    {invalidProjectCount > 0 && (
                      <span className="text-destructive ml-1">/ {invalidProjectCount}</span>
                    )}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="clients">
              <ResultsTable results={clientResults} />
            </TabsContent>
            <TabsContent value="projects">
              <ResultsTable results={projectResults} />
            </TabsContent>
          </Tabs>

          {(invalidClientCount > 0 || invalidProjectCount > 0) && (
            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/20 rounded-md p-3">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {language === "en" 
                ? "Invalid rows will be skipped during import. Fix them in the Excel file and re-upload." 
                : "سيتم تخطي الصفوف غير الصالحة أثناء الاستيراد. أصلحها في ملف الإكسل وأعد الرفع."}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              {text.close}
            </Button>
            <Button 
              onClick={handleImport} 
              disabled={importing || (validClientCount === 0 && validProjectCount === 0)}
              className="gap-2"
            >
              <CheckCircle2 className="h-4 w-4" />
              {text.importAll} ({validClientCount + validProjectCount})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
