import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Upload,
  Search,
  Filter,
  Grid,
  List,
  FileText,
  Image,
  File,
  MoreVertical,
  Download,
  Eye,
  Trash2,
  FolderOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const documents = [
  { id: 1, name: "Class 10A Report Cards", type: "pdf", size: "2.4 MB", date: "2024-03-15", category: "Reports" },
  { id: 2, name: "Science Lab Photos", type: "image", size: "5.1 MB", date: "2024-03-14", category: "Media" },
  { id: 3, name: "Annual Curriculum Plan", type: "doc", size: "1.2 MB", date: "2024-03-12", category: "Planning" },
  { id: 4, name: "Student Certificates", type: "pdf", size: "8.3 MB", date: "2024-03-10", category: "Certificates" },
  { id: 5, name: "Field Trip Permission", type: "pdf", size: "512 KB", date: "2024-03-08", category: "Forms" },
  { id: 6, name: "Class Photos 2024", type: "image", size: "12.5 MB", date: "2024-03-05", category: "Media" },
  { id: 7, name: "Exam Schedule Q2", type: "doc", size: "245 KB", date: "2024-03-01", category: "Planning" },
  { id: 8, name: "Parent Meeting Notes", type: "pdf", size: "1.8 MB", date: "2024-02-28", category: "Reports" },
];

const typeIcons: Record<string, { icon: any; color: string }> = {
  pdf: { icon: FileText, color: "text-danger" },
  image: { icon: Image, color: "text-primary" },
  doc: { icon: File, color: "text-accent" },
};

const Documents = () => {
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDoc, setSelectedDoc] = useState<number | null>(null);

  const selectedDocument = documents.find((d) => d.id === selectedDoc);

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Document Center</h1>
          <p className="text-muted-foreground mt-1">Manage all your documents in one place</p>
        </div>
        <Button variant="gradient" className="gap-2">
          <Upload className="w-4 h-4" />
          Upload Document
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Search & Filters */}
          <div className="stat-card animate-fade-in">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12"
                />
              </div>
              <div className="flex gap-3">
                <select className="h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
                  <option value="">All Categories</option>
                  <option value="reports">Reports</option>
                  <option value="media">Media</option>
                  <option value="planning">Planning</option>
                  <option value="forms">Forms</option>
                </select>
                <Button variant="outline" size="icon" className="h-12 w-12">
                  <Filter className="w-5 h-5" />
                </Button>
                <div className="flex border border-input rounded-xl overflow-hidden">
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setViewMode("grid")}
                    className="h-12 w-12 rounded-none"
                  >
                    <Grid className="w-5 h-5" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setViewMode("list")}
                    className="h-12 w-12 rounded-none"
                  >
                    <List className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="stat-card animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-foreground">All Documents</h3>
              <span className="text-sm text-muted-foreground">{documents.length} files</span>
            </div>

            {viewMode === "grid" ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {documents.map((doc, index) => {
                  const TypeIcon = typeIcons[doc.type].icon;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoc(doc.id)}
                      className={cn(
                        "p-4 rounded-xl cursor-pointer transition-all duration-200 animate-scale-in",
                        selectedDoc === doc.id
                          ? "bg-primary/10 border-2 border-primary"
                          : "bg-secondary/30 hover:bg-secondary/50 border-2 border-transparent"
                      )}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="aspect-square rounded-xl bg-secondary mb-3 flex items-center justify-center">
                        <TypeIcon className={cn("w-12 h-12", typeIcons[doc.type].color)} />
                      </div>
                      <p className="font-medium text-foreground text-sm truncate">{doc.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">{doc.size}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                {documents.map((doc, index) => {
                  const TypeIcon = typeIcons[doc.type].icon;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoc(doc.id)}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all duration-200 animate-slide-in",
                        selectedDoc === doc.id
                          ? "bg-primary/10 border border-primary"
                          : "bg-secondary/30 hover:bg-secondary/50 border border-transparent"
                      )}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                        <TypeIcon className={cn("w-6 h-6", typeIcons[doc.type].color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{doc.name}</p>
                        <p className="text-sm text-muted-foreground">{doc.category}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">{doc.size}</p>
                      <p className="text-sm text-muted-foreground">{doc.date}</p>
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Details Panel */}
        <div className="lg:col-span-1">
          <div className="stat-card sticky top-8 animate-fade-in">
            {selectedDocument ? (
              <>
                <div className="text-center mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-secondary mx-auto mb-4 flex items-center justify-center">
                    {(() => {
                      const TypeIcon = typeIcons[selectedDocument.type].icon;
                      return <TypeIcon className={cn("w-10 h-10", typeIcons[selectedDocument.type].color)} />;
                    })()}
                  </div>
                  <h3 className="font-semibold text-foreground">{selectedDocument.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedDocument.type.toUpperCase()}</p>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Size</span>
                    <span className="text-foreground">{selectedDocument.size}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Category</span>
                    <span className="text-foreground">{selectedDocument.category}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Uploaded</span>
                    <span className="text-foreground">{selectedDocument.date}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Button variant="gradient" className="w-full gap-2">
                    <Download className="w-4 h-4" />
                    Download
                  </Button>
                  <Button variant="outline" className="w-full gap-2">
                    <Eye className="w-4 h-4" />
                    Preview
                  </Button>
                  <Button variant="ghost" className="w-full gap-2 text-danger hover:text-danger hover:bg-danger/10">
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 rounded-2xl bg-secondary mx-auto mb-4 flex items-center justify-center">
                  <FolderOpen className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground">Select a document to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Documents;
