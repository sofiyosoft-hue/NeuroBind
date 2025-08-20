import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { toast } from '@/hooks/use-toast';

interface VoiceCommand {
  keywords: string[];
  action: () => void;
  description: string;
}

export function useVoiceCommands() {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [, setLocation] = useLocation();

  // Voice commands configuration
  const commands: VoiceCommand[] = [
    // Navigation commands
    {
      keywords: ['go home', 'home page', 'go to home', 'home'],
      action: () => setLocation('/'),
      description: 'Navigate to home page'
    },
    {
      keywords: ['go to about', 'about page', 'about us', 'about'],
      action: () => setLocation('/about'),
      description: 'Navigate to about page'
    },
    {
      keywords: ['go to services', 'services page', 'services', 'our services'],
      action: () => setLocation('/services'),
      description: 'Navigate to services page'
    },
    {
      keywords: ['go to portfolio', 'portfolio page', 'portfolio', 'our work', 'projects'],
      action: () => setLocation('/portfolio'),
      description: 'Navigate to portfolio page'
    },
    {
      keywords: ['go to contact', 'contact page', 'contact us', 'contact'],
      action: () => setLocation('/contact'),
      description: 'Navigate to contact page'
    },
    
    // Scrolling commands
    {
      keywords: ['scroll up', 'go up', 'page up', 'scroll to top', 'top'],
      action: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
      description: 'Scroll to top of page'
    },
    {
      keywords: ['scroll down', 'go down', 'page down', 'scroll to bottom', 'bottom'],
      action: () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }),
      description: 'Scroll to bottom of page'
    },
    {
      keywords: ['scroll middle', 'go to middle', 'center', 'middle'],
      action: () => window.scrollTo({ top: document.body.scrollHeight / 2, behavior: 'smooth' }),
      description: 'Scroll to middle of page'
    },
    
    // Section navigation (for home page)
    {
      keywords: ['go to hero', 'hero section', 'top section'],
      action: () => {
        const element = document.getElementById('hero');
        element?.scrollIntoView({ behavior: 'smooth' });
      },
      description: 'Navigate to hero section'
    },
    {
      keywords: ['go to team', 'team section', 'our team'],
      action: () => {
        const element = document.getElementById('team');
        element?.scrollIntoView({ behavior: 'smooth' });
      },
      description: 'Navigate to team section'
    },
    {
      keywords: ['go to testimonials', 'testimonials section', 'reviews'],
      action: () => {
        const element = document.getElementById('testimonials');
        element?.scrollIntoView({ behavior: 'smooth' });
      },
      description: 'Navigate to testimonials section'
    },
    
    // Voice control commands
    {
      keywords: ['stop listening', 'turn off voice', 'stop voice commands', 'voice off'],
      action: () => stopListening(),
      description: 'Turn off voice commands'
    },
    {
      keywords: ['help', 'voice help', 'what can I say', 'voice commands'],
      action: () => showVoiceHelp(),
      description: 'Show available voice commands'
    }
  ];

  const showVoiceHelp = () => {
    const helpText = commands
      .map(cmd => `• "${cmd.keywords[0]}" - ${cmd.description}`)
      .join('\n');
    
    toast({
      title: "🎤 Voice Commands Available",
      description: (
        <div className="text-sm space-y-1 max-h-60 overflow-y-auto">
          <p className="font-semibold mb-2">Say any of these commands:</p>
          {commands.map((cmd, index) => (
            <div key={index} className="flex flex-col">
              <span className="text-purple-400">"{cmd.keywords[0]}"</span>
              <span className="text-gray-300 text-xs">{cmd.description}</span>
            </div>
          ))}
        </div>
      ),
      duration: 10000,
    });
  };

  const processVoiceCommand = (transcript: string) => {
    const lowerTranscript = transcript.toLowerCase().trim();
    
    // Find matching command
    const matchedCommand = commands.find(command =>
      command.keywords.some(keyword => 
        lowerTranscript.includes(keyword.toLowerCase())
      )
    );

    if (matchedCommand) {
      matchedCommand.action();
      toast({
        title: "🎤 Voice Command Executed",
        description: `"${transcript}" - ${matchedCommand.description}`,
        duration: 2000,
      });
      return true;
    }

    return false;
  };

  const startListening = () => {
    if (!isSupported || !recognitionRef.current) return;

    try {
      recognitionRef.current.start();
      setIsListening(true);
      
      toast({
        title: "🎤 Voice Commands Active",
        description: "Listening for commands... Say 'help' to see available commands.",
        duration: 3000,
      });
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      toast({
        title: "Voice Command Error",
        description: "Could not start voice recognition. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      
      toast({
        title: "🔇 Voice Commands Disabled",
        description: "Voice recognition has been turned off.",
        duration: 2000,
      });
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        console.log('Voice command detected:', transcript);
        
        const commandProcessed = processVoiceCommand(transcript);
        
        if (!commandProcessed) {
          toast({
            title: "🎤 Command Not Recognized",
            description: `"${transcript}" - Say 'help' to see available commands.`,
            duration: 3000,
          });
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        
        if (event.error === 'not-allowed') {
          toast({
            title: "Microphone Permission Required",
            description: "Please allow microphone access to use voice commands.",
            variant: "destructive",
            duration: 5000,
          });
        } else if (event.error === 'no-speech') {
          // Silently restart if no speech detected
          if (isListening) {
            setTimeout(() => {
              if (isListening && recognitionRef.current) {
                recognitionRef.current.start();
              }
            }, 100);
          }
        }
      };

      recognition.onend = () => {
        // Auto-restart if still supposed to be listening
        if (isListening) {
          setTimeout(() => {
            if (isListening && recognitionRef.current) {
              recognitionRef.current.start();
            }
          }, 100);
        }
      };

      recognitionRef.current = recognition;
    } else {
      setIsSupported(false);
      console.warn('Speech recognition not supported in this browser');
    }

    // Cleanup
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [isListening]);

  // Auto-stop when tab becomes inactive
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isListening) {
        stopListening();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isListening]);

  return {
    isListening,
    isSupported,
    startListening,
    stopListening,
    toggleListening,
    showVoiceHelp
  };
}

// Add types for speech recognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}