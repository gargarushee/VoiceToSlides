import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Code, FileText, FileCode } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ExportActionsProps {
  presentationId: string;
}

export default function ExportActions({ presentationId }: ExportActionsProps) {
  const { toast } = useToast();

  const handleExport = async (format: 'html' | 'pdf' | 'json') => {
    try {
      const response = await fetch(`/api/export/${format}/${presentationId}`);
      
      if (!response.ok) {
        throw new Error(`Failed to export as ${format.toUpperCase()}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition?.match(/filename="(.+)"/)?.[1] || `presentation.${format}`;
      a.download = filename;
      
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export successful",
        description: `Presentation exported as ${format.toUpperCase()}`
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: error instanceof Error ? error.message : `Failed to export as ${format.toUpperCase()}`,
        variant: "destructive"
      });
    }
  };

  return (
    <Card className="mt-8 glass-effect shadow-xl border-0 gradient-border">
      <CardContent className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-bold text-slate-800 mb-1">Export Presentation</h3>
            <p className="text-sm text-slate-500">Download your slides in various formats</p>
          </div>
          <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
            3
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Button
            variant="outline"
            onClick={() => handleExport('html')}
            className="flex flex-col items-center justify-center p-8 h-32 border-2 border-slate-200 hover:border-primary-400 hover:bg-primary-50 group rounded-2xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            data-testid="button-export-html"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
              <Code className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-center">
              <div className="font-semibold text-slate-700 mb-1">HTML</div>
              <div className="text-xs text-slate-500">Interactive Reveal.js</div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => handleExport('pdf')}
            className="flex flex-col items-center justify-center p-8 h-32 border-2 border-slate-200 hover:border-primary-400 hover:bg-primary-50 group rounded-2xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            data-testid="button-export-pdf"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-red-100 to-pink-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
              <FileText className="w-6 h-6 text-red-600" />
            </div>
            <div className="text-center">
              <div className="font-semibold text-slate-700 mb-1">PDF</div>
              <div className="text-xs text-slate-500">Print-ready document</div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => handleExport('json')}
            className="flex flex-col items-center justify-center p-8 h-32 border-2 border-slate-200 hover:border-primary-400 hover:bg-primary-50 group rounded-2xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
            data-testid="button-export-json"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
              <FileCode className="w-6 h-6 text-green-600" />
            </div>
            <div className="text-center">
              <div className="font-semibold text-slate-700 mb-1">JSON</div>
              <div className="text-xs text-slate-500">Raw data format</div>
            </div>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
