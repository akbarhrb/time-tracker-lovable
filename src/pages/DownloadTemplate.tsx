import { useEffect, useState } from "react";
import * as XLSX from "xlsx";

const DownloadTemplate = () => {
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const wb = XLSX.utils.book_new();

    const headers = [
      "Type * (client/project)",
      "Name *",
      "Contact Person",
      "Email",
      "Phone",
      "Region * (central/eastern/western/northern/southern)",
      "Industry",
      "Sub-Activity",
      "Accounting Standards (IFRS/GAAP/SOCPA/Other)",
      "Client Name (for projects)",
      "Project Type (audit/tax/feasibility/advisory/compliance/other)",
      "Financial Year",
      "Start Date (YYYY-MM-DD)",
      "End Date (YYYY-MM-DD)",
      "Estimated Hours",
      "Description",
    ];

    const exampleRows = [
      ["client", "Acme Corp", "John Doe", "john@acme.com", "+966 50 000 0000", "central", "Technology", "Software Development", "IFRS", "", "", "", "", "", "", ""],
      ["client", "Gulf Trading Co", "Sara Ali", "sara@gulf.com", "+966 55 111 2222", "eastern", "Manufacturing", "Automotive Parts", "SOCPA", "", "", "", "", "", "", ""],
      ["project", "Annual Audit 2025", "", "", "", "", "", "", "", "Acme Corp", "audit", "2025", "2025-01-01", "2025-12-31", "500", "Full year audit engagement"],
      ["project", "Tax Filing Q4", "", "", "", "", "", "", "", "Gulf Trading Co", "tax", "2025", "2025-10-01", "2025-11-15", "120", "Quarterly tax filing"],
    ];

    const sheet = XLSX.utils.aoa_to_sheet([headers, ...exampleRows]);
    sheet["!cols"] = headers.map(() => ({ wch: 28 }));
    XLSX.utils.book_append_sheet(wb, sheet, "Import");

    XLSX.writeFile(wb, "AS_Partners_Import_Template.xlsx");
    setDownloaded(true);
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold text-foreground">
          {downloaded ? "✅ Template Downloaded!" : "Generating template..."}
        </h1>
        <p className="text-muted-foreground">
          {downloaded
            ? "Check your downloads folder for AS_Partners_Import_Template.xlsx"
            : "Please wait..."}
        </p>
      </div>
    </div>
  );
};

export default DownloadTemplate;
