import { useState, useEffect, useRef } from "react";
import { Play, Pause, Phone, PhoneOff, Radio, Volume2, Users, Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

interface Host {
  id: string;
  name: string;
  personality: string;
  avatar: string;
  color: string;
  description: string;
}

interface TranscriptEntry {
  id: string;
  speaker: string;
  content: string;
  timestamp: string;
  isHost: boolean;
}

interface PodcastStudioProps {
  conversationId: string | null;
  onSendMessage?: (message: string) => Promise<void>;
}

const hosts: Host[] = [
  {
    id: "alex",
    name: "Alex",
    personality: "Tech Expert",
    avatar: "A",
    color: "bg-gradient-to-br from-blue-500 to-purple-600",
    description: "Analytical mind who loves technical details and cutting-edge innovations"
  },
  {
    id: "jordan",
    name: "Jordan",
    personality: "Creative",
    avatar: "J",
    color: "bg-gradient-to-br from-pink-500 to-orange-500",
    description: "Imaginative thinker who explores possibilities and thinks outside the box"
  },
  {
    id: "sam",
    name: "Sam",
    personality: "Moderator",
    avatar: "S",
    color: "bg-gradient-to-br from-green-500 to-teal-600",
    description: "Balanced perspective, asks great questions and keeps conversation flowing"
  }
];

export default function PodcastStudio({ conversationId, onSendMessage }: PodcastStudioProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCallingIn, setIsCallingIn] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(1800); // 30 minutes episode
  const [currentSpeaker, setCurrentSpeaker] = useState<string>("sam");
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [userInput, setUserInput] = useState("");
  const [episodeTitle] = useState("The Future of AI: Possibilities and Perspectives");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  // Progress timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentTime < duration) {
      interval = setInterval(() => {
        setCurrentTime(prev => Math.min(prev + 1, duration));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentTime, duration]);

  // Generate initial podcast content when component mounts
  useEffect(() => {
    generatePodcastSegment();
  }, []);

  const generatePodcastSegment = async () => {
    if (isGenerating || !onSendMessage) return;
    
    setIsGenerating(true);
    try {
      // Generate opening dialogue
      const openingTranscript: TranscriptEntry[] = [
        {
          id: "1",
          speaker: "Sam",
          content: "Welcome to FABS Tech Talk! I'm Sam, your host, and today we're diving into an absolutely fascinating topic: " + episodeTitle,
          timestamp: formatTime(0),
          isHost: true
        },
        {
          id: "2",
          speaker: "Alex",
          content: "Thanks Sam! I'm Alex, and from a technical perspective, what we're seeing in AI right now is unprecedented. The rate of advancement in language models, vision systems, and reasoning capabilities is exponential.",
          timestamp: formatTime(5),
          isHost: true
        },
        {
          id: "3",
          speaker: "Jordan",
          content: "And I'm Jordan! What excites me most is how AI is becoming a creative collaborator. We're not just talking about automation anymore - we're talking about augmentation of human creativity and imagination.",
          timestamp: formatTime(12),
          isHost: true
        }
      ];
      
      setTranscript(openingTranscript);
      
      // Continue generating conversation
      if (isPlaying) {
        await generateHostDialogue();
      }
    } catch (error) {
      console.error("Error generating podcast:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateHostDialogue = async () => {
    if (!onSendMessage) return;
    
    // Rotate speakers
    const speakers = ["alex", "jordan", "sam"];
    const nextSpeaker = speakers[(speakers.indexOf(currentSpeaker) + 1) % speakers.length];
    setCurrentSpeaker(nextSpeaker);
    
    // Generate contextual response with host-specific prompt
    const hostPrompt = `Continue the podcast discussion about "${episodeTitle}". Keep response concise and conversational.`;
    
    try {
      // Send message with podcast host information
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          message: hostPrompt,
          provider: "openai",
          mode: "podcast",
          podcastHost: nextSpeaker
        }),
      });
      
      if (!response.ok) throw new Error("Failed to generate host dialogue");
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";
      
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const text = decoder.decode(value, { stream: true });
          const lines = text.split("\n");
          
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (!data) continue;
              
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  fullResponse += parsed.content;
                }
              } catch (e) {
                console.error("Failed to parse SSE data:", e);
              }
            }
          }
        }
      }
      
      // Add host dialogue to transcript
      const host = hosts.find(h => h.id === nextSpeaker);
      setTranscript(prev => [...prev, {
        id: Date.now().toString(),
        speaker: host?.name || nextSpeaker,
        content: fullResponse,
        timestamp: formatTime(currentTime),
        isHost: true
      }]);
      
    } catch (error) {
      console.error("Error generating host dialogue:", error);
    }
  };

  const handleCallIn = () => {
    if (!isCallingIn) {
      setIsCallingIn(true);
      toast({
        title: "You're On Air!",
        description: "You're now live with the podcast hosts. Share your thoughts!",
      });
      
      // Add call-in notification to transcript
      setTranscript(prev => [...prev, {
        id: Date.now().toString(),
        speaker: "Sam",
        content: "Oh wonderful! We have a caller joining us. Welcome to the show! What's on your mind?",
        timestamp: formatTime(currentTime),
        isHost: true
      }]);
    } else {
      handleHangUp();
    }
  };

  const handleHangUp = () => {
    setIsCallingIn(false);
    setUserInput("");
    toast({
      title: "Call Ended",
      description: "Thanks for calling in! The podcast continues...",
    });
    
    // Add hang-up notification to transcript
    setTranscript(prev => [...prev, {
      id: Date.now().toString(),
      speaker: "Sam",
      content: "Thanks for that wonderful contribution! Let's continue our discussion...",
      timestamp: formatTime(currentTime),
      isHost: true
    }]);
  };

  const handleUserSubmit = async () => {
    if (!userInput.trim() || !onSendMessage) return;
    
    // Add user message to transcript
    setTranscript(prev => [...prev, {
      id: Date.now().toString(),
      speaker: "Caller",
      content: userInput,
      timestamp: formatTime(currentTime),
      isHost: false
    }]);
    
    // Send to AI for response
    const callerPrompt = `Respond as one of the podcast hosts to the caller's comment: "${userInput}". Be welcoming and engaging.`;
    await onSendMessage(callerPrompt);
    
    setUserInput("");
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (currentTime / duration) * 100;

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-background via-background to-primary/5">
      {/* Studio Header */}
      <div className="relative p-6 border-b border-border/50">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10 animate-pulse" />
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Radio className="w-8 h-8 text-primary" />
              {isPlaying && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              )}
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                FABS Podcast Studio
              </h2>
              <p className="text-sm text-muted-foreground">
                {isCallingIn ? "ON AIR - Live Call" : isPlaying ? "Now Playing" : "Ready to Stream"}
              </p>
            </div>
          </div>
          
          {isCallingIn && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="px-4 py-2 bg-red-500/20 border border-red-500 rounded-full flex items-center gap-2"
            >
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-red-500">ON AIR</span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          {/* Left Panel - Player & Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Episode Info Card */}
            <Card className="p-6 bg-card/50 backdrop-blur-sm border-primary/20">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold">{episodeTitle}</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Episode #{Math.floor(Math.random() * 100) + 1} • {formatTime(duration)} • Tech Talk Series
                  </p>
                </div>

                {/* Host Avatars */}
                <div className="flex items-center gap-4">
                  {hosts.map((host) => (
                    <motion.div
                      key={host.id}
                      className="relative"
                      animate={currentSpeaker === host.id ? { scale: 1.1 } : { scale: 1 }}
                    >
                      <Avatar className={`w-12 h-12 ${currentSpeaker === host.id ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                        <AvatarFallback className={`${host.color} text-white font-bold`}>
                          {host.avatar}
                        </AvatarFallback>
                      </Avatar>
                      {currentSpeaker === host.id && isPlaying && (
                        <motion.div
                          className="absolute -bottom-1 -right-1"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 1 }}
                        >
                          <Volume2 className="w-4 h-4 text-primary" />
                        </motion.div>
                      )}
                      <div className="text-center mt-1">
                        <p className="text-xs font-medium">{host.name}</p>
                        <p className="text-xs text-muted-foreground">{host.personality}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Waveform Visualizer */}
                <div className="relative h-20 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center gap-1">
                    {Array.from({ length: 50 }).map((_, i) => (
                      <motion.div
                        key={i}
                        className="w-1 bg-primary/60 rounded-full"
                        animate={isPlaying ? {
                          height: [20, Math.random() * 60 + 10, 20],
                        } : { height: 20 }}
                        transition={{
                          duration: Math.random() * 1 + 0.5,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="absolute h-full bg-gradient-to-r from-primary to-accent"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                {/* Playback Controls */}
                <div className="flex items-center justify-center gap-4">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setIsMuted(!isMuted)}
                    data-testid="button-mute"
                  >
                    {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </Button>
                  
                  <Button
                    size="lg"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-16 h-16 rounded-full bg-primary hover:bg-primary/90"
                    data-testid="button-play-pause"
                  >
                    {isPlaying ? (
                      <Pause className="w-6 h-6" />
                    ) : (
                      <Play className="w-6 h-6 ml-1" />
                    )}
                  </Button>

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant={isCallingIn ? "destructive" : "default"}
                      size="lg"
                      onClick={handleCallIn}
                      className={`${!isCallingIn ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700' : ''} shadow-lg`}
                      data-testid="button-call-in"
                    >
                      {isCallingIn ? (
                        <>
                          <PhoneOff className="w-4 h-4 mr-2" />
                          Hang Up
                        </>
                      ) : (
                        <>
                          <Phone className="w-4 h-4 mr-2" />
                          Call In
                        </>
                      )}
                    </Button>
                  </motion.div>
                </div>
              </div>
            </Card>

            {/* Call-In Interface */}
            <AnimatePresence>
              {isCallingIn && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                >
                  <Card className="p-4 bg-card/50 backdrop-blur-sm border-green-500/30">
                    <div className="flex items-center gap-4">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-gradient-to-br from-green-500 to-emerald-600 text-white">
                          U
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 flex gap-2">
                        <Input
                          placeholder="Share your thoughts with the hosts..."
                          value={userInput}
                          onChange={(e) => setUserInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleUserSubmit()}
                          className="flex-1"
                          data-testid="input-caller"
                        />
                        <Button 
                          onClick={handleUserSubmit}
                          disabled={!userInput.trim()}
                          data-testid="button-send-caller"
                        >
                          Send
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Panel - Transcript */}
          <div className="lg:col-span-1">
            <Card className="h-full p-4 bg-card/50 backdrop-blur-sm border-primary/20">
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-4 h-4 text-primary" />
                <h3 className="font-semibold">Live Transcript</h3>
              </div>
              
              <ScrollArea className="h-[500px]" ref={transcriptRef}>
                <div className="space-y-4 pr-4">
                  {transcript.map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`${entry.isHost ? '' : 'bg-primary/10 rounded-lg p-2'}`}
                    >
                      <div className="flex items-start gap-2">
                        <div className={`text-xs font-semibold ${entry.isHost ? 'text-primary' : 'text-green-500'}`}>
                          {entry.speaker}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {entry.timestamp}
                        </div>
                      </div>
                      <p className="text-sm mt-1 leading-relaxed">
                        {entry.content}
                      </p>
                    </motion.div>
                  ))}
                  
                  {isGenerating && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-200" />
                      </div>
                      <span className="text-xs">Generating...</span>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}