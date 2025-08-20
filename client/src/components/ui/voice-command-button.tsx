import { Mic, MicOff, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVoiceCommands } from '@/hooks/use-voice-commands';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface VoiceCommandButtonProps {
  className?: string;
  variant?: "default" | "outline" | "secondary" | "ghost" | "link" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
}

export default function VoiceCommandButton({ 
  className, 
  variant = "default",
  size = "icon" 
}: VoiceCommandButtonProps) {
  const { isListening, isSupported, toggleListening, showVoiceHelp } = useVoiceCommands();

  if (!isSupported) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size={size}
            disabled
            className={cn(
              "opacity-50 cursor-not-allowed",
              className
            )}
          >
            <MicOff className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Voice commands not supported in this browser</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className="flex gap-2">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={isListening ? "default" : variant}
            size={size}
            onClick={toggleListening}
            className={cn(
              "transition-all duration-300",
              isListening && [
                "bg-gradient-to-r from-purple-600 to-blue-600",
                "shadow-lg shadow-purple-500/25",
                "animate-pulse"
              ],
              className
            )}
          >
            {isListening ? (
              <Mic className="h-4 w-4" />
            ) : (
              <MicOff className="h-4 w-4" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {isListening 
              ? "Voice commands active - Click to turn off" 
              : "Click to enable voice commands"
            }
          </p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size={size}
            onClick={showVoiceHelp}
            className={cn("", className)}
          >
            <HelpCircle className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Show available voice commands</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}