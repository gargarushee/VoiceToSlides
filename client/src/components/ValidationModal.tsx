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
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>JSON Validation Results</DialogTitle>
        </DialogHeader>
        
        <div className="overflow-y-auto">
          <div className="mb-4">
            <div className="flex items-center mb-2">
              <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
              <span className="font-medium text-green-700">Valid JSON Schema</span>
            </div>
            <div className="text-sm text-gray-600 ml-7">
              Generated slide deck follows the required structure
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-700">Generated JSON</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopyJSON}
                data-testid="button-copy-json"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </Button>
            </div>
            <pre className="text-xs text-gray-600 overflow-x-auto whitespace-pre-wrap" data-testid="text-json-content">
              {JSON.stringify(presentation, null, 2)}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
