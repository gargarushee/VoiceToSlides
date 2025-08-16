import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Download, AlertCircle, CheckCircle, Eye } from 'lucide-react';
import ProcessingAnimation from '@/components/ProcessingAnimation';
import SlidePreview from '@/components/SlidePreview';
import SpeakerNotesViewer from '@/components/SpeakerNotesViewer';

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
    refetchInterval: (query) => {
      // Stop polling if job is done or error
      return query.state.data?.status === 'done' || query.state.data?.status === 'error' ? false : 2000;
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
          <>
            <ProcessingAnimation 
              status="error"
              progress={job.progress || 0}
            />
            
            {/* Corrupted Audio File Error */}
            {job.error === 'CORRUPTED_AUDIO_FILE' && (
              <Card className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <AlertCircle className="h-6 w-6 text-red-500 mt-1" />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
                        Audio File Error
                      </h3>
                      <p className="text-red-700 dark:text-red-300 mb-4">
                        We couldn't process your audio file. It appears to be corrupted, damaged, or in an unsupported format. 
                        Please check your file and try uploading again.
                      </p>
                      <div className="space-y-2 text-sm text-red-600 dark:text-red-400">
                        <p><strong>Common issues:</strong></p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>File is corrupted or incomplete</li>
                          <li>File format not supported (try MP3, WAV, or M4A)</li>
                          <li>File is too short or contains no audio</li>
                          <li>File was not properly uploaded</li>
                        </ul>
                      </div>
                      <div className="mt-6">
                        <Button asChild className="bg-red-600 hover:bg-red-700 text-white">
                          <Link href="/">
                            Try Again with New File
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Empty Transcription Error */}
            {job.error === 'EMPTY_TRANSCRIPTION' && (
              <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <AlertCircle className="h-6 w-6 text-orange-500 mt-1" />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-orange-800 dark:text-orange-200 mb-2">
                        No Speech Detected
                      </h3>
                      <p className="text-orange-700 dark:text-orange-300 mb-4">
                        We couldn't detect any clear speech in your audio file. The audio might be too quiet, 
                        noisy, or contain no spoken words.
                      </p>
                      <div className="space-y-2 text-sm text-orange-600 dark:text-orange-400">
                        <p><strong>Tips for better results:</strong></p>
                        <ul className="list-disc list-inside space-y-1 ml-4">
                          <li>Speak clearly and loudly enough to be heard</li>
                          <li>Record in a quiet environment with minimal background noise</li>
                          <li>Ensure your microphone is working properly</li>
                          <li>Make sure the audio contains actual speech (at least 10-15 seconds)</li>
                          <li>Try using a different audio format (MP3 or WAV work best)</li>
                        </ul>
                      </div>
                      <div className="mt-6">
                        <Button asChild className="bg-orange-600 hover:bg-orange-700 text-white">
                          <Link href="/">
                            Record New Audio
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Generic Error */}
            {job.error && job.error !== 'CORRUPTED_AUDIO_FILE' && job.error !== 'EMPTY_TRANSCRIPTION' && (
              <Card className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <AlertCircle className="h-6 w-6 text-red-500 mt-1" />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
                        Processing Error
                      </h3>
                      <p className="text-red-700 dark:text-red-300 mb-4">
                        Something went wrong while processing your audio file. Please try again.
                      </p>
                      <p className="text-sm text-red-600 dark:text-red-400 font-mono bg-red-100 dark:bg-red-950 p-2 rounded">
                        {job.error}
                      </p>
                      <div className="mt-4">
                        <Button asChild variant="outline">
                          <Link href="/">
                            Try Again
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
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
              pptx: job.results.pptxUrl,
              speakerNotesUrl: job.results.speakerNotesUrl,
              speakerNotesTextUrl: job.results.speakerNotesTextUrl,
              bundleUrl: job.results.bundleUrl
            }}
          />
        )}

        {/* Speaker Notes Viewer */}
        {job.status === 'done' && job.results?.slides && (
          <SpeakerNotesViewer 
            slides={job.results.slides}
            downloadUrls={{
              speakerNotesUrl: job.results.speakerNotesUrl,
              speakerNotesTextUrl: job.results.speakerNotesTextUrl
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