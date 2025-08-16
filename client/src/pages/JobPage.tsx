import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, Eye, FileText, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface JobStatus {
  status: string;
  results?: {
    htmlUrl?: string;
    pdfUrl?: string;
  };
  transcript?: string;
  error?: string;
  progress?: number;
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'done':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-blue-500 animate-pulse" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'done':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'generating':
      case 'transcribing':
      case 'rendering':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p>Loading job status...</p>
        </div>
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
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-6">
        <Button variant="outline" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
        </Button>
      </div>

      <div className="space-y-6">
        {/* Status Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(job.status)}
              Presentation Generation
            </CardTitle>
            <CardDescription>Job ID: {id}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge 
                  variant={job.status === 'done' ? 'default' : 'secondary'}
                  className={`${getStatusColor(job.status)} text-white`}
                >
                  {job.status.toUpperCase()}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {job.progress}% complete
                </span>
              </div>
            </div>

            {job.progress !== undefined && (
              <Progress value={job.progress} className="w-full" />
            )}

            {job.status === 'error' && job.error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-red-700 mb-2">
                  <AlertCircle className="h-4 w-4" />
                  <span className="font-medium">Error</span>
                </div>
                <p className="text-red-600 text-sm">{job.error}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Transcript Card */}
        {job.transcript && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Transcript
              </CardTitle>
              <CardDescription>
                Generated from your audio recording
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 rounded-lg p-4 max-h-40 overflow-y-auto">
                <p className="text-sm leading-relaxed">{job.transcript}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Card */}
        {job.status === 'done' && job.results && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Your Presentation is Ready!
              </CardTitle>
              <CardDescription>
                Download or view your generated presentation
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