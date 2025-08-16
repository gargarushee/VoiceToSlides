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
    <Card className="mt-6 bg-white shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Export Presentation</h3>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">Step 3</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            variant="outline"
            onClick={() => handleExport('html')}
            className="flex flex-col items-center justify-center p-6 h-20 hover:border-primary-500 hover:bg-primary-50 group"
            data-testid="button-export-html"
          >
            <Code className="w-6 h-6 text-gray-400 group-hover:text-primary-500 mb-2" />
            <div className="text-center">
              <div className="font-medium text-gray-700 group-hover:text-primary-700">HTML</div>
              <div className="text-xs text-gray-500">Reveal.js format</div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => handleExport('pdf')}
            className="flex flex-col items-center justify-center p-6 h-20 hover:border-primary-500 hover:bg-primary-50 group"
            data-testid="button-export-pdf"
          >
            <FileText className="w-6 h-6 text-gray-400 group-hover:text-primary-500 mb-2" />
            <div className="text-center">
              <div className="font-medium text-gray-700 group-hover:text-primary-700">PDF</div>
              <div className="text-xs text-gray-500">Print-ready</div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => handleExport('json')}
            className="flex flex-col items-center justify-center p-6 h-20 hover:border-primary-500 hover:bg-primary-50 group"
            data-testid="button-export-json"
          >
            <FileCode className="w-6 h-6 text-gray-400 group-hover:text-primary-500 mb-2" />
            <div className="text-center">
              <div className="font-medium text-gray-700 group-hover:text-primary-700">JSON</div>
              <div className="text-xs text-gray-500">Raw data</div>
            </div>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
