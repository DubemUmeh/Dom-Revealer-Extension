import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check, Code } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface CodeViewerProps {
  htmlContent: string;
  url?: string;
}

export const CodeViewer = ({ htmlContent, url }: CodeViewerProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(htmlContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied to clipboard",
        description: "HTML code has been copied successfully",
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Unable to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const formatHTML = (html: string) => {
    // Simple HTML formatting with syntax highlighting classes
    return html
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/(&lt;\/?)([\w-]+)([^&]*?)(&gt;)/g, 
        '<span class="syntax-tag">$1$2</span><span class="syntax-attr">$3</span><span class="syntax-tag">$4</span>')
      .replace(/([\w-]+)(=)"([^"]*?)"/g, 
        '<span class="syntax-attr">$1$2</span><span class="syntax-string">"$3"</span>')
      .replace(/(&lt;!--)(.*?)(--&gt;)/g, 
        '<span class="syntax-comment">$1$2$3</span>');
  };

  return (
    <div className="w-full bg-card border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-secondary border-b border-border">
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">
            {url ? `Rendered HTML - ${new URL(url).hostname}` : 'Rendered HTML'}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={copyToClipboard}
          className="gap-2"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Code
            </>
          )}
        </Button>
      </div>

      {/* Code Content */}
      <div className="p-4 bg-code-bg overflow-auto max-h-96">
        <pre className="text-sm font-mono leading-relaxed">
          <code 
            dangerouslySetInnerHTML={{ 
              __html: formatHTML(htmlContent) 
            }}
            className="text-foreground"
          />
        </pre>
      </div>
    </div>
  );
};