import { useState, useEffect } from 'react';
import { URLInput } from '@/components/URLInput';
import { CodeViewer } from '@/components/CodeViewer';
import { getCurrentTabHTML } from '@/utils/htmlFetcher';
import { useToast } from '@/components/ui/use-toast';
import { Card } from '@/components/ui/card';
import { Globe, Eye } from 'lucide-react';

const Index = () => {
  const [htmlContent, setHtmlContent] = useState('');
  const [currentUrl, setCurrentUrl] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Check if we're in extension environment and get current tab info
  useEffect(() => {
    const getCurrentTabInfo = async () => {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        try {
          const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tabs[0]) {
            setCurrentUrl(tabs[0].url || '');
            setCurrentTitle(tabs[0].title || '');
          }
        } catch (error) {
          console.error('Failed to get current tab info:', error);
        }
      }
    };

    getCurrentTabInfo();
  }, []);

  const handleFetchHTML = async () => {
    setIsLoading(true);
    
    try {
      const result = await getCurrentTabHTML();
      
      if (result.success && result.html) {
        setHtmlContent(result.html);
        setCurrentUrl(result.url || '');
        setCurrentTitle(result.title || '');
        
        const hostname = result.url ? new URL(result.url).hostname : 'current page';
        toast({
          title: "HTML Extracted Successfully",
          description: `Retrieved rendered HTML from ${hostname}`,
        });
      } else {
        toast({
          title: "Error",
          description: result.error || 'Failed to extract HTML from current page',
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error extracting HTML:", error);
      toast({
        title: "Error",
        description: "Failed to extract HTML content from the current page",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-2">
              <Globe className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">Inspect Clone</h1>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Eye className="h-4 w-4" />
              <span>Extract rendered HTML from current browser tab</span>
            </div>
          </div>
          
          {currentUrl && (
            <div className="text-center text-xs text-muted-foreground mb-4">
              Current: {currentTitle || new URL(currentUrl).hostname}
            </div>
          )}
          
          {/* URL Input */}
          <div className="flex justify-center">
            <URLInput onFetch={handleFetchHTML} isLoading={isLoading} currentUrl={currentUrl} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {htmlContent ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Inspecting:</span>
              <span className="text-foreground font-mono">{currentUrl}</span>
            </div>
            <CodeViewer htmlContent={htmlContent} url={currentUrl} />
          </div>
        ) : (
          <Card className="p-12 text-center bg-card border-border">
            <Globe className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">
              Ready to Inspect
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Click "Extract HTML" to get the rendered HTML from the current browser tab.
              Navigate to any webpage first, then open this extension.
            </p>
            {!currentUrl && (
              <p className="text-xs text-muted-foreground mt-2">
                Navigate to a webpage first, then open this extension
              </p>
            )}
          </Card>
        )}
      </main>
    </div>
  );
};

export default Index;
