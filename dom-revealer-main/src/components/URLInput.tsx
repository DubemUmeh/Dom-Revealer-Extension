import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Loader2, Globe } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface URLInputProps {
  onFetch: () => void;
  isLoading: boolean;
  currentUrl?: string;
}

export const URLInput = ({ onFetch, isLoading, currentUrl }: URLInputProps) => {
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUrl) {
      toast({
        title: "No Active Tab",
        description: "Please navigate to a webpage first, then use this extension",
        variant: "destructive",
      });
      return;
    }

    // Check if current URL is accessible
    if (currentUrl.startsWith('chrome://') || 
        currentUrl.startsWith('chrome-extension://') ||
        currentUrl.startsWith('edge://') ||
        currentUrl.startsWith('moz-extension://')) {
      toast({
        title: "Restricted Page",
        description: "Cannot extract HTML from browser internal pages",
        variant: "destructive",
      });
      return;
    }

    onFetch();
  };

  const formatUrl = (url: string) => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname + urlObj.pathname;
    } catch {
      return url;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 w-full max-w-2xl">
      <div className="relative flex-1">
        <Input
          type="text"
          value={currentUrl ? formatUrl(currentUrl) : "No active tab"}
          className="pl-10 bg-muted/50 border-border cursor-not-allowed text-muted-foreground"
          disabled
          readOnly
        />
        <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      </div>
      <Button 
        type="submit" 
        disabled={isLoading || !currentUrl}
        className="bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Extracting...
          </>
        ) : (
          <>
            <Search className="h-4 w-4 mr-2" />
            Extract HTML
          </>
        )}
      </Button>
    </form>
  );
};