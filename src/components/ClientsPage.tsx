import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Building2, Eye } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Client, Region, AccountingStandard, regionLabels, accountingStandardsLabels } from "@/types";
import { BulkImport } from "@/components/BulkImport";

interface ClientsPageProps {
  language: "en" | "ar";
  userRole?: string;
  userRegion?: Region;
}

export const ClientsPage = ({ language, userRole = "admin", userRegion }: ClientsPageProps) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    email: "",
    phone: "",
    region: "central" as Region,
    industry: "",
    subActivity: "",
    accountingStandards: "IFRS" as AccountingStandard,
  });

  // Mock clients data
  const [clients, setClients] = useState<Client[]>([
    { id: "1", name: "ABC Corporation", contact: "John Smith", email: "john@abc.com", phone: "+966 50 123 4567", projects: 5, region: "central", industry: "Financial Services", subActivity: "Investment Banking", accountingStandards: "IFRS" },
    { id: "2", name: "XYZ Limited", contact: "Sarah Ahmed", email: "sarah@xyz.com", phone: "+966 50 234 5678", projects: 3, region: "eastern", industry: "Manufacturing", subActivity: "Automotive Parts", accountingStandards: "SOCPA" },
    { id: "3", name: "DEF Industries", contact: "Mohammed Ali", email: "ali@def.com", phone: "+966 50 345 6789", projects: 4, region: "central", industry: "Retail", subActivity: "E-commerce", accountingStandards: "IFRS" },
    { id: "4", name: "GHI Enterprises", contact: "Fatima Hassan", email: "fatima@ghi.com", phone: "+966 50 456 7890", projects: 6, region: "western", industry: "Healthcare", subActivity: "Medical Equipment", accountingStandards: "GAAP" },
    { id: "5", name: "JKL Services", contact: "Omar Khan", email: "omar@jkl.com", phone: "+966 50 567 8901", projects: 2, region: "northern", industry: "Consulting", subActivity: "Business Advisory", accountingStandards: "IFRS" },
  ]);

  // Check if user can edit based on region (for Regional Partner)
  const canEdit = (clientRegion: Region) => {
    if (userRole === "regional-partner") {
      return clientRegion === userRegion;
    }
    return userRole === "admin" || userRole === "admin-secretary";
  };

  const text = {
    title: language === "en" ? "Clients Management" : "إدارة العملاء",
    addClient: language === "en" ? "Add Client" : "إضافة عميل",
    editClient: language === "en" ? "Edit Client" : "تعديل العميل",
    viewClient: language === "en" ? "View Client" : "عرض العميل",
    deleteClient: language === "en" ? "Delete Client" : "حذف العميل",
    name: language === "en" ? "Client Name" : "اسم العميل",
    contact: language === "en" ? "Contact Person" : "جهة الاتصال",
    email: language === "en" ? "Email" : "البريد الإلكتروني",
    phone: language === "en" ? "Phone" : "الهاتف",
    region: language === "en" ? "Region" : "المنطقة",
    industry: language === "en" ? "Industry" : "الصناعة",
    subActivity: language === "en" ? "Sub-Activity" : "النشاط الفرعي",
    accountingStandards: language === "en" ? "Accounting Standards" : "المعايير المحاسبية",
    projects: language === "en" ? "Projects" : "المشاريع",
    actions: language === "en" ? "Actions" : "الإجراءات",
    save: language === "en" ? "Save" : "حفظ",
    cancel: language === "en" ? "Cancel" : "إلغاء",
    close: language === "en" ? "Close" : "إغلاق",
    roleIndicator: language === "en" ? `Role: ${userRole}` : `الدور: ${userRole}`,
    regionRestriction: language === "en" ? "You can only edit clients in your region" : "يمكنك فقط تعديل العملاء في منطقتك",
  };

  const resetForm = () => {
    setFormData({
      name: "",
      contact: "",
      email: "",
      phone: "",
      region: "central",
      industry: "",
      subActivity: "",
      accountingStandards: "IFRS",
    });
  };

  const handleAddClient = () => {
    if (!formData.name.trim()) {
      toast({
        title: language === "en" ? "Validation Error" : "خطأ في التحقق",
        description: language === "en" ? "Client name is required" : "اسم العميل مطلوب",
        variant: "destructive",
      });
      return;
    }

    // Check for duplicate names
    if (clients.some(c => c.name.toLowerCase() === formData.name.toLowerCase())) {
      toast({
        title: language === "en" ? "Duplicate Client" : "عميل مكرر",
        description: language === "en" ? "A client with this name already exists" : "يوجد عميل بهذا الاسم بالفعل",
        variant: "destructive",
      });
      return;
    }

    const newClient: Client = {
      id: Date.now().toString(),
      ...formData,
      projects: 0,
    };

    setClients([...clients, newClient]);
    setIsAddDialogOpen(false);
    resetForm();
    
    toast({
      title: language === "en" ? "Client Added" : "تمت إضافة العميل",
      description: language === "en" ? "New client has been added successfully" : "تم إضافة عميل جديد بنجاح",
    });
  };

  const handleEditClient = () => {
    if (!selectedClient) return;
    
    setClients(clients.map(c => 
      c.id === selectedClient.id 
        ? { ...c, ...formData }
        : c
    ));
    
    setIsEditDialogOpen(false);
    setSelectedClient(null);
    resetForm();
    
    toast({
      title: language === "en" ? "Client Updated" : "تم تحديث العميل",
      description: language === "en" ? "Client information has been updated" : "تم تحديث معلومات العميل",
    });
  };

  const handleDeleteClient = (client: Client) => {
    if (!canEdit(client.region)) {
      toast({
        title: language === "en" ? "Permission Denied" : "تم رفض الإذن",
        description: text.regionRestriction,
        variant: "destructive",
      });
      return;
    }

    setClients(clients.filter(c => c.id !== client.id));
    toast({
      title: language === "en" ? "Client Deleted" : "تم حذف العميل",
      description: language === "en" ? "Client has been removed" : "تم إزالة العميل",
    });
  };

  const openEditDialog = (client: Client) => {
    if (!canEdit(client.region)) {
      toast({
        title: language === "en" ? "Permission Denied" : "تم رفض الإذن",
        description: text.regionRestriction,
        variant: "destructive",
      });
      return;
    }
    
    setSelectedClient(client);
    setFormData({
      name: client.name,
      contact: client.contact,
      email: client.email,
      phone: client.phone,
      region: client.region,
      industry: client.industry,
      subActivity: client.subActivity,
      accountingStandards: client.accountingStandards,
    });
    setIsEditDialogOpen(true);
  };

  const openViewDialog = (client: Client) => {
    setSelectedClient(client);
    setIsViewDialogOpen(true);
  };

  const ClientFormFields = () => (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">{text.name} *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact">{text.contact}</Label>
          <Input
            id="contact"
            value={formData.contact}
            onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">{text.email}</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">{text.phone}</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{text.region} *</Label>
          <Select 
            value={formData.region} 
            onValueChange={(v) => setFormData({ ...formData, region: v as Region })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(regionLabels).map(([key, labels]) => (
                <SelectItem key={key} value={key}>
                  {labels[language]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>{text.accountingStandards}</Label>
          <Select 
            value={formData.accountingStandards} 
            onValueChange={(v) => setFormData({ ...formData, accountingStandards: v as AccountingStandard })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(accountingStandardsLabels).map(([key, labels]) => (
                <SelectItem key={key} value={key}>
                  {labels[language]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="industry">{text.industry}</Label>
          <Input
            id="industry"
            value={formData.industry}
            onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="subActivity">{text.subActivity}</Label>
          <Input
            id="subActivity"
            value={formData.subActivity}
            onChange={(e) => setFormData({ ...formData, subActivity: e.target.value })}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6" />
            {text.title}
          </h2>
          <Badge variant="outline" className="text-xs">
            {text.roleIndicator}
          </Badge>
        </div>
        {(userRole === "admin" || userRole === "admin-secretary") && (
          <div className="flex gap-2 flex-wrap">
            <BulkImport
              language={language}
              existingClients={clients}
              onImportClients={(newClients) => {
                const imported = newClients.map((c, i) => ({
                  ...c,
                  id: `import-${Date.now()}-${i}`,
                  projects: 0,
                }));
                setClients(prev => [...prev, ...imported]);
              }}
              onImportProjects={() => {}}
            />
            <Button onClick={() => { resetForm(); setIsAddDialogOpen(true); }} className="gap-2">
              <Plus className="h-4 w-4" />
              {text.addClient}
            </Button>
          </div>
        )}
      </div>

      {userRole === "regional-partner" && (
        <Card className="bg-muted/50">
          <CardContent className="py-3">
            <p className="text-sm text-muted-foreground">
              {text.regionRestriction} ({regionLabels[userRegion || "central"][language]})
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{text.name}</TableHead>
                <TableHead>{text.contact}</TableHead>
                <TableHead>{text.region}</TableHead>
                <TableHead>{text.industry}</TableHead>
                <TableHead>{text.accountingStandards}</TableHead>
                <TableHead className="text-center">{text.projects}</TableHead>
                <TableHead className="text-right">{text.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {clients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell>
                    <div>
                      <div>{client.contact}</div>
                      <div className="text-xs text-muted-foreground">{client.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {regionLabels[client.region][language]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div>{client.industry}</div>
                      <div className="text-xs text-muted-foreground">{client.subActivity}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {accountingStandardsLabels[client.accountingStandards][language]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{client.projects}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => openViewDialog(client)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {canEdit(client.region) && (
                        <>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => openEditDialog(client)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDeleteClient(client)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add Client Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{text.addClient}</DialogTitle>
            <DialogDescription>
              {language === "en" ? "Add a new client to the system" : "إضافة عميل جديد إلى النظام"}
            </DialogDescription>
          </DialogHeader>
          <ClientFormFields />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              {text.cancel}
            </Button>
            <Button onClick={handleAddClient}>{text.save}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Client Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{text.editClient}</DialogTitle>
            <DialogDescription>
              {language === "en" ? "Update client information" : "تحديث معلومات العميل"}
            </DialogDescription>
          </DialogHeader>
          <ClientFormFields />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              {text.cancel}
            </Button>
            <Button onClick={handleEditClient}>{text.save}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Client Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{text.viewClient}</DialogTitle>
          </DialogHeader>
          {selectedClient && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.name}</Label>
                  <p className="font-medium">{selectedClient.name}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.contact}</Label>
                  <p className="font-medium">{selectedClient.contact}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.email}</Label>
                  <p className="font-medium">{selectedClient.email}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.phone}</Label>
                  <p className="font-medium">{selectedClient.phone}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.region}</Label>
                  <Badge variant="outline">
                    {regionLabels[selectedClient.region][language]}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.accountingStandards}</Label>
                  <Badge variant="secondary">
                    {accountingStandardsLabels[selectedClient.accountingStandards][language]}
                  </Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">{text.industry}</Label>
                  <p className="font-medium">{selectedClient.industry || "-"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{text.subActivity}</Label>
                  <p className="font-medium">{selectedClient.subActivity || "-"}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">{text.projects}</Label>
                <p className="font-medium">{selectedClient.projects}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsViewDialogOpen(false)}>{text.close}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
