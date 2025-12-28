import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Paperclip, Calendar, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const notes = [
  {
    id: 1,
    student: "Sarah Johnson",
    class: "10A",
    date: "2024-03-15",
    title: "Academic Progress Review",
    content: "Sarah has shown excellent improvement in Mathematics. Her problem-solving skills have developed significantly. Recommend continuing with advanced practice problems.",
    type: "academic",
  },
  {
    id: 2,
    student: "Michael Brown",
    class: "10A",
    date: "2024-03-14",
    title: "Behavioral Observation",
    content: "Michael has been more engaged in class discussions lately. His participation in group activities has improved. Continue to encourage this positive behavior.",
    type: "behavioral",
  },
  {
    id: 3,
    student: "Emma Wilson",
    class: "10B",
    date: "2024-03-12",
    title: "Parent Meeting Notes",
    content: "Met with Emma's parents regarding her science project. They are supportive and will help with materials at home. Follow-up scheduled for next month.",
    type: "meeting",
  },
  {
    id: 4,
    student: "James Davis",
    class: "10B",
    date: "2024-03-10",
    title: "Extra Support Needed",
    content: "James requires additional support in English comprehension. Suggesting after-school tutoring sessions twice a week. Will monitor progress closely.",
    type: "support",
  },
];

const typeColors: Record<string, { bg: string; text: string }> = {
  academic: { bg: "bg-primary/10", text: "text-primary" },
  behavioral: { bg: "bg-success/10", text: "text-success" },
  meeting: { bg: "bg-warning/10", text: "text-warning" },
  support: { bg: "bg-accent/10", text: "text-accent" },
};

const Guidance = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleAddNote = () => {
    toast({
      title: "Note Added",
      description: "Guidance note has been saved successfully.",
    });
    setIsDialogOpen(false);
  };

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Student Guidance</h1>
          <p className="text-muted-foreground mt-1">Track and manage student guidance notes</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="gradient" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Note
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add Guidance Note</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Student</label>
                <Input placeholder="Search student..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Note Type</label>
                <select className="w-full h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
                  <option value="academic">Academic Progress</option>
                  <option value="behavioral">Behavioral</option>
                  <option value="meeting">Parent Meeting</option>
                  <option value="support">Extra Support</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Title</label>
                <Input placeholder="Enter note title" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Note</label>
                <textarea
                  rows={4}
                  placeholder="Write your note here..."
                  className="w-full rounded-xl border border-input bg-secondary/30 px-4 py-3 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Attachment (Optional)</label>
                <div className="flex items-center gap-2 p-3 rounded-xl border border-dashed border-border hover:border-primary/50 transition-colors cursor-pointer">
                  <Paperclip className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Click to attach a file</span>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="gradient" onClick={handleAddNote}>
                  Save Note
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="stat-card mb-6 animate-fade-in">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search notes by student or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12"
            />
          </div>
          <div className="flex gap-3">
            <select className="h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
              <option value="">All Types</option>
              <option value="academic">Academic</option>
              <option value="behavioral">Behavioral</option>
              <option value="meeting">Meeting</option>
              <option value="support">Support</option>
            </select>
            <select className="h-12 px-4 rounded-xl border border-input bg-secondary/30 text-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all">
              <option value="">All Classes</option>
              <option value="10A">Class 10A</option>
              <option value="10B">Class 10B</option>
              <option value="9A">Class 9A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        {notes.map((note, index) => (
          <div
            key={note.id}
            className="stat-card animate-fade-in relative overflow-hidden"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* Type indicator */}
            <div
              className={`absolute left-0 top-0 bottom-0 w-1 ${typeColors[note.type].bg.replace("/10", "")}`}
            />
            
            <div className="flex flex-col md:flex-row md:items-start gap-4">
              {/* Avatar */}
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-primary" />
              </div>
              
              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h3 className="font-semibold text-foreground">{note.title}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[note.type].bg} ${typeColors[note.type].text}`}>
                    {note.type}
                  </span>
                </div>
                <p className="text-muted-foreground mb-3">{note.content}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    {note.student}
                  </span>
                  <span>Class {note.class}</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {note.date}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <Button variant="ghost" size="sm" className="text-primary">
                Edit
              </Button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default Guidance;
