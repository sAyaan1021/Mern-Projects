import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, FileText, Eye, Trash2, Image, File, Grid, List } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const uploadedDocs = [
  { id: 1, name: "Sarah Johnson - Q1 Report", type: "pdf", student: "Sarah Johnson", exam: "Q1 2024", date: "2024-03-15" },
  { id: 2, name: "Michael Brown - Mid Term", type: "image", student: "Michael Brown", exam: "Mid Term", date: "2024-03-12" },
  { id: 3, name: "Emma Wilson - Final Report", type: "pdf", student: "Emma Wilson", exam: "Final", date: "2024-03-10" },
  { id: 4, name: "James Davis - Assessment", type: "pdf", student: "James Davis", exam: "Assessment", date: "2024-03-08" },
];

const MarksheetUpload = () => {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isDragging, setIsDragging] = useState(false);

  const handleUpload = () => {
    toast({
      title: "Document Uploaded",
      description: "Marksheet has been uploaded successfully.",
    });
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Marksheet Upload</h1>
        <p className="text-muted-foreground mt-1">Upload PDF or image marksheets for students</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Form */}
        <div className="lg:col-span-1 space-y-6">
          <div className="stat-card animate-fade-in">
            <h3 className="text-lg font-semibold text-foreground mb-6">Upload Document</h3>
            
            {/* Drag & Drop */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleUpload();
              }}
              className={cn(
                "border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 mb-6",
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50"
              )}
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Upload className="w-7 h-7 text-primary" />
              </div>
              <p className="text-sm text-foreground mb-1">Drop file here</p>
              <p className="text-xs text-muted-foreground">PDF, PNG, JPG (Max 10MB)</p>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Student Name</label>
                <Input placeholder="Search or select student" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Class</label>
                <select className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
                  <option value="">Select Class</option>
                  <option value="10A">Class 10A</option>
                  <option value="10B">Class 10B</option>
                  <option value="9A">Class 9A</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Exam Type</label>
                <select className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
                  <option value="">Select Exam</option>
                  <option value="q1">Q1 Assessment</option>
                  <option value="mid">Mid Term</option>
                  <option value="final">Final Exam</option>
                </select>
              </div>
              <Button variant="gradient" className="w-full gap-2">
                <Upload className="w-4 h-4" />
                Upload Document
              </Button>
            </div>
          </div>
        </div>

        {/* Document List */}
        <div className="lg:col-span-2">
          <div className="stat-card animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">Uploaded Documents</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("grid")}
                  className="h-9 w-9"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("list")}
                  className="h-9 w-9"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-2 gap-4">
                {uploadedDocs.map((doc, index) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-all duration-200 animate-scale-in group"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="aspect-video rounded-lg bg-secondary mb-3 flex items-center justify-center">
                      {doc.type === "pdf" ? (
                        <FileText className="w-12 h-12 text-danger" />
                      ) : (
                        <Image className="w-12 h-12 text-primary" />
                      )}
                    </div>
                    <p className="font-medium text-foreground text-sm truncate">{doc.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{doc.exam} • {doc.date}</p>
                    <div className="flex items-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="sm" className="h-8 gap-1">
                        <Eye className="w-3 h-3" />
                        View
                      </Button>
                      <Button variant="ghost" size="sm" className="h-8 text-danger gap-1">
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {uploadedDocs.map((doc, index) => (
                  <div
                    key={doc.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-all duration-200 animate-slide-in"
                    style={{ animationDelay: `${index * 30}ms` }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                      {doc.type === "pdf" ? (
                        <FileText className="w-6 h-6 text-danger" />
                      ) : (
                        <Image className="w-6 h-6 text-primary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{doc.name}</p>
                      <p className="text-sm text-muted-foreground">{doc.student} • {doc.exam}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">{doc.date}</p>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <Eye className="w-4 h-4 text-muted-foreground" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <Trash2 className="w-4 h-4 text-danger" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MarksheetUpload;
