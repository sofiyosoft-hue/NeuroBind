import { useVoiceCommands } from '@/hooks/use-voice-commands';
import { cn } from '@/lib/utils';

export default function VoiceCommandIndicator() {
  const { isListening, isSupported } = useVoiceCommands();

  if (!isSupported || !isListening) return null;

  return (
    <div className="fixed top-20 right-4 z-50 bg-gradient-to-r from-purple-600/90 to-blue-600/90 backdrop-blur-md rounded-full px-4 py-2 shadow-lg border border-purple-500/30">
      <div className="flex items-center space-x-2">
        <div className="relative">
          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
          <div className="absolute inset-0 w-3 h-3 bg-red-500 rounded-full animate-ping opacity-75"></div>
        </div>
        <span className="text-white text-sm font-medium">
          Listening for voice commands...
        </span>
      </div>
    </div>
  );
}