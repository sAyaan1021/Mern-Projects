import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, Download, Check, X, AlertCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { generateMarksCSVTemplate, uploadMarksCSV, MarksCSVTemplateParams } from "@/services/marksService";

const previewData = [
  { rollNo: "101", name: "Sarah Johnson", math: 85, science: 78, english: 92, status: "valid" },
  { rollNo: "102", name: "Michael Brown", math: 72, science: 88, english: 76, status: "valid" },
  { rollNo: "103", name: "Emma Wilson", math: 90, science: 82, english: 88, status: "valid" },
  { rollNo: "104", name: "James Davis", math: "", science: 75, english: 80, status: "error" },
  { rollNo: "105", name: "Olivia Martinez", math: 78, science: 85, english: 91, status: "valid" },
];

const MarksUpload = () => {
  const { toast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isGeneratingTemplate, setIsGeneratingTemplate] = useState(false);
  
  // Template generation params
  const [templateParams, setTemplateParams] = useState<MarksCSVTemplateParams>({
    subject_id: 0,
    academic_year_id: 0,
    exam_type_id: 0,
    class_name: "",
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setShowPreview(true);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setShowPreview(true);
    }
  };

  const handleDownloadTemplate = async () => {
    if (!templateParams.subject_id || !templateParams.academic_year_id || !templateParams.exam_type_id) {
      toast({
        title: "Missing Parameters",
        description: "Please fill in Subject ID, Academic Year ID, and Exam Type ID to generate template.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsGeneratingTemplate(true);
      const blob = await generateMarksCSVTemplate(templateParams);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `marks_template_${templateParams.subject_id}_${templateParams.exam_type_id}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Template Downloaded",
        description: "CSV template has been downloaded successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.response?.data?.detail || "Failed to generate template. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingTemplate(false);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: "No File Selected",
        description: "Please select a CSV file to upload.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploading(true);
      const result = await uploadMarksCSV(file);
      
      toast({
        title: "Upload Successful",
        description: `${result.length} marks entries have been uploaded successfully.`,
      });
      
      // Reset form
      setFile(null);
      setShowPreview(false);
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error?.response?.data?.detail || "Failed to upload marks. Please check your CSV format.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Upload Marks (Excel/CSV)</h1>
        <p className="text-muted-foreground mt-1">Upload marks for multiple students at once</p>
      </div>

      {/* Upload Area */}
      {!showPreview && (
        <div className="stat-card animate-fade-in">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50 hover:bg-secondary/30"
            )}
          >
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <FileSpreadsheet className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Drag & Drop your file here
            </h3>
            <p className="text-muted-foreground mb-6">
              or click to browse from your computer
            </p>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload">
              <Button variant="gradient" className="gap-2 cursor-pointer" asChild>
                <span>
                  <Upload className="w-4 h-4" />
                  Choose File
                </span>
              </Button>
            </label>
            <p className="text-sm text-muted-foreground mt-4">
              Supported formats: .xlsx, .xls, .csv (Max 5MB)
            </p>
          </div>

          {/* Template Download */}
          <div className="mt-6 space-y-4">
            <div className="p-4 rounded-xl bg-secondary/30">
              <h3 className="font-medium text-foreground mb-4">Generate CSV Template</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Subject ID</label>
                  <input
                    type="number"
                    value={templateParams.subject_id || ""}
                    onChange={(e) => setTemplateParams({ ...templateParams, subject_id: Number(e.target.value) })}
                    className="w-full h-10 px-4 rounded-xl border border-input bg-background text-foreground"
                    placeholder="Enter subject ID"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Academic Year ID</label>
                  <input
                    type="number"
                    value={templateParams.academic_year_id || ""}
                    onChange={(e) => setTemplateParams({ ...templateParams, academic_year_id: Number(e.target.value) })}
                    className="w-full h-10 px-4 rounded-xl border border-input bg-background text-foreground"
                    placeholder="Enter academic year ID"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Exam Type ID</label>
                  <input
                    type="number"
                    value={templateParams.exam_type_id || ""}
                    onChange={(e) => setTemplateParams({ ...templateParams, exam_type_id: Number(e.target.value) })}
                    className="w-full h-10 px-4 rounded-xl border border-input bg-background text-foreground"
                    placeholder="Enter exam type ID"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Class Name (Optional)</label>
                  <input
                    type="text"
                    value={templateParams.class_name || ""}
                    onChange={(e) => setTemplateParams({ ...templateParams, class_name: e.target.value })}
                    className="w-full h-10 px-4 rounded-xl border border-input bg-background text-foreground"
                    placeholder="e.g., 10th"
                  />
                </div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-secondary/30 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                  <Download className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Download Template</p>
                  <p className="text-sm text-muted-foreground">Use our template for accurate uploads</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                className="gap-2" 
                onClick={handleDownloadTemplate}
                disabled={isGeneratingTemplate}
              >
                {isGeneratingTemplate ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {isGeneratingTemplate ? "Generating..." : "Download"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Preview */}
      {showPreview && (
        <div className="space-y-6 animate-fade-in">
          {/* File Info */}
          <div className="stat-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileSpreadsheet className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{file?.name || "marks_data.xlsx"}</p>
                  <p className="text-sm text-muted-foreground">
                    {previewData.length} records found • {previewData.filter(d => d.status === "error").length} errors
                  </p>
                </div>
              </div>
              <Button variant="ghost" onClick={() => setShowPreview(false)}>
                Change File
              </Button>
            </div>
          </div>

          {/* Error Alert */}
          {previewData.some(d => d.status === "error") && (
            <div className="p-4 rounded-xl bg-danger/10 border border-danger/20 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-danger mt-0.5" />
              <div>
                <p className="font-medium text-danger">Some records have errors</p>
                <p className="text-sm text-danger/80">Please fix the highlighted rows before uploading</p>
              </div>
            </div>
          )}

          {/* Preview Table */}
          <div className="stat-card overflow-hidden">
            <h3 className="text-lg font-semibold text-foreground mb-4">Data Preview</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Roll No</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Name</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Math</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">Science</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-muted-foreground">English</th>
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((row, index) => (
                    <tr
                      key={index}
                      className={cn(
                        "table-row",
                        row.status === "error" && "bg-danger/5"
                      )}
                    >
                      <td className="py-3 px-4">
                        {row.status === "valid" ? (
                          <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center">
                            <Check className="w-4 h-4 text-success" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-danger/10 flex items-center justify-center">
                            <X className="w-4 h-4 text-danger" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-foreground">{row.rollNo}</td>
                      <td className="py-3 px-4 text-foreground">{row.name}</td>
                      <td className={cn("py-3 px-4", !row.math && "text-danger font-medium")}>
                        {row.math || "Missing"}
                      </td>
                      <td className="py-3 px-4 text-foreground">{row.science}</td>
                      <td className="py-3 px-4 text-foreground">{row.english}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowPreview(false)}>
              Cancel
            </Button>
            <Button 
              variant="gradient" 
              onClick={handleUpload} 
              className="gap-2"
              disabled={isUploading}
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {isUploading ? "Uploading..." : "Upload Marks"}
            </Button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MarksUpload;
