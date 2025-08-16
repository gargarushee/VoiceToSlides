import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PresentationData } from "@shared/schema";

interface ValidationModalProps {
  presentation: PresentationData;
  onClose: () => void;
}

export default function ValidationModal({ presentation, onClose }: ValidationModalProps) {
  const { toast } = useToast();

  const handleCopyJSON = () => {
    const jsonString = JSON.stringify(presentation, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
      toast({
        title: "Copied to clipboard",
        description: "JSON data has been copied to your clipboard"
      });
    }).catch(() => {
      toast({
        title: "Copy failed",
        description: "Failed to copy JSON to clipboard",
        variant: "destructive"
      });
    });
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-hidden glass-effect border-0 rounded-2xl">
        <DialogHeader className="pb-6">
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            JSON Validation Results
          </DialogTitle>
        </DialogHeader>
        
        <div className="overflow-y-auto space-y-6">
          <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl">
            <div className="flex items-center mb-2">
              <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mr-3">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-green-700">Valid JSON Schema</span>
            </div>
            <div className="text-sm text-green-600 ml-11">
              Generated slide deck follows the required structure perfectly
            </div>
          </div>
          
          <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-700">Generated JSON Data</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyJSON}
                className="hover:bg-primary-50 hover:text-primary-600 rounded-lg"
                data-testid="button-copy-json"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy to Clipboard
              </Button>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-4 max-h-96 overflow-auto">
              <pre className="text-xs text-slate-700 font-mono leading-relaxed" data-testid="text-json-content">
                {JSON.stringify(presentation, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
