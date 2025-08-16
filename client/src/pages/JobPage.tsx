import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, AlertCircle, CheckCircle } from 'lucide-react';
import ProcessingAnimation from '@/components/ProcessingAnimation';
import SlidePreview from '@/components/SlidePreview';

interface JobStatus {
  status: string;
  results?: {
    htmlUrl?: string;
    pdfUrl?: string;
    pptxUrl?: string;
    slides?: Array<{
      title: string;
      bullets: string[];
      speakerNotes: string;
    }>;
  };
  transcript?: string;
  error?: string;
  progress?: number;
  theme?: string;
}

export default function JobPage() {
  const { id } = useParams<{ id: string }>();

  const { data: job, isLoading, error } = useQuery<JobStatus>({
    queryKey: ['job', id],
    queryFn: async () => {
      const response = await fetch(`/api/jobs/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch job status');
      }
      return response.json();
    },
    refetchInterval: (data) => {
      // Stop polling if job is done or error
      return data?.status === 'done' || data?.status === 'error' ? false : 2000;
    },
    enabled: !!id,
  });

  const handleDownload = (format: 'html' | 'pdf' | 'pptx') => {
    const urls = {
      html: job?.results?.htmlUrl,
      pdf: job?.results?.pdfUrl,
      pptx: job?.results?.pptxUrl
    };
    
    const url = urls[format];
    if (url) {
      window.open(url, '_blank');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <ProcessingAnimation status="queued" progress={0} />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Card>
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Job Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The job you're looking for doesn't exist or has been deleted.
            </p>
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="mb-6">
        <Button variant="outline" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </Button>
      </div>

      <div className="space-y-6">
        {/* Processing Animation for active jobs */}
        {job.status !== 'done' && job.status !== 'error' && (
          <ProcessingAnimation 
            status={job.status as any}
            progress={job.progress || 0}
          />
        )}

        {/* Error State */}
        {job.status === 'error' && (
          <ProcessingAnimation 
            status="error"
            progress={job.progress || 0}
          />
        )}

        {/* Transcript Card */}
        {job.transcript && (
          <Card>
            <CardHeader>
              <CardTitle>Transcript Preview</CardTitle>
              <CardDescription>
                Generated from your audio recording
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 max-h-40 overflow-y-auto">
                <p className="text-sm leading-relaxed">{job.transcript}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Slide Preview for completed jobs */}
        {job.status === 'done' && job.results?.slides && (
          <SlidePreview 
            slides={job.results.slides}
            theme={job.theme || 'simple'}
            onDownload={handleDownload}
            downloadUrls={{
              html: job.results.htmlUrl,
              pdf: job.results.pdfUrl,
              pptx: job.results.pptxUrl
            }}
          />
        )}

        {/* Legacy Download Section (fallback) */}
        {job.status === 'done' && job.results && !job.results.slides && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Your Presentation is Ready!
              </CardTitle>
              <CardDescription>
                Download your generated presentation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {job.results.htmlUrl && (
                  <div className="space-y-2">
                    <h4 className="font-medium">HTML Presentation</h4>
                    <p className="text-sm text-muted-foreground">
                      Interactive web presentation with speaker notes
                    </p>
                    <div className="space-x-2">
                      <Button asChild data-testid="button-view-html">
                        <a href={job.results.htmlUrl} target="_blank" rel="noopener noreferrer">
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </a>
                      </Button>
                      <Button variant="outline" asChild data-testid="button-download-html">
                        <a href={job.results.htmlUrl} download>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </a>
                      </Button>
                    </div>
                  </div>
                )}

                {job.results.pdfUrl && (
                  <div className="space-y-2">
                    <h4 className="font-medium">PDF Document</h4>
                    <p className="text-sm text-muted-foreground">
                      Printable document format
                    </p>
                    <div className="space-x-2">
                      <Button asChild data-testid="button-view-pdf">
                        <a href={job.results.pdfUrl} target="_blank" rel="noopener noreferrer">
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </a>
                      </Button>
                      <Button variant="outline" asChild data-testid="button-download-pdf">
                        <a href={job.results.pdfUrl} download>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </a>
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Tip:</strong> Press 'S' in the HTML presentation to toggle speaker notes view.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}