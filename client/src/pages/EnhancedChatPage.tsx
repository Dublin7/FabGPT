import { useState, useRef, useEffect } from "react";
import { Plus, MessageSquare, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import ChatMessage from "@/components/ChatMessage";
import ChatInput from "@/components/ChatInput";
import TypingIndicator from "@/components/TypingIndicator";
import EmptyState from "@/components/EmptyState";
import ScrollToBottom from "@/components/ScrollToBottom";
import VoiceInput from "@/components/VoiceInput";
import ModeSelector from "@/components/ModeSelector";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import PodcastStudio from "@/components/PodcastStudio";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Conversation, Message } from "@shared/schema";

export default function EnhancedChatPage() {
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [provider, setProvider] = useState<"openai" | "gemini">("openai");
  const [mode, setMode] = useState<"observer" | "vision" | "copilot" | "stillness" | "podcast">("copilot");
  const [isTalkMode, setIsTalkMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isNewChatRef = useRef(false);
  const { toast } = useToast();

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });


  // Auto-load most recent conversation on page load (but not when user clicked New Chat)
  useEffect(() => {
    if (conversations.length > 0 && !currentConversationId && !isNewChatRef.current) {
      const mostRecent = conversations[0]; // Already sorted by createdAt desc
      setCurrentConversationId(mostRecent.id);
    }
  }, [conversations, currentConversationId]);

  useEffect(() => {
    if (currentConversationId) {
      loadMessages(currentConversationId);
    }
  }, [currentConversationId]);

  const loadMessages = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`);
      const msgs = await response.json();
      setMessages(msgs);
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  };

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  useEffect(() => {
    if (messages.length > 0 || isTyping) {
      scrollToBottom();
    }
  }, [messages, isTyping]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollButton(!isNearBottom && messages.length > 0);
  };

  const createConversationMutation = useMutation({
    mutationFn: async (): Promise<Conversation> => {
      const response = await apiRequest("POST", "/api/conversations", {
        title: "New Chat",
        mode: "chat",
      });
      return await response.json();
    },
    onSuccess: (conversation: Conversation) => {
      setCurrentConversationId(conversation.id);
      setMessages([]);
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  const sendMessage = async (conversationId: string, content: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const userMessage: Message = {
      id: Date.now().toString(),
      conversationId,
      role: "user",
      content,
      type: "text",
      metadata: null,
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId,
          message: content,
          provider,
          mode,
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (!data) continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.done) {
                  break;
                }
                if (parsed.content) {
                  fullResponse += parsed.content;

                  setMessages((prev) => {
                    const filtered = prev.filter((m) => m.id !== "temp-assistant");
                    return [
                      ...filtered,
                      {
                        id: "temp-assistant",
                        conversationId,
                        role: "assistant",
                        content: fullResponse,
                        type: "text",
                        metadata: null,
                        createdAt: new Date(),
                      },
                    ];
                  });
                }
              } catch (e) {
                console.error("Failed to parse SSE data:", e);
              }
            }
          }
        }
      }

      // Reload messages to get the final saved version
      await loadMessages(conversationId);

      // If in talk mode, speak the response
      if (isTalkMode && fullResponse) {
        await speakText(fullResponse);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsTyping(false);
    }
  };

  const speakText = async (text: string) => {
    try {
      // Stop and cleanup any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }

      // Limit text length for TTS
      const truncatedText = text.substring(0, 4000);

      const response = await fetch("/api/text-to-speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: truncatedText }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate speech");
      }

      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);

      const audio = new Audio(audioUrl);
      audioRef.current = audio;

      audio.onerror = () => {
        console.error("Audio playback error");
        toast({
          title: "Audio Error",
          description: "Failed to play AI response",
          variant: "destructive",
        });
      };

      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
      };

      await audio.play();
    } catch (error: any) {
      console.error("Text-to-speech error:", error);
      toast({
        title: "Voice Error",
        description: error.message || "Failed to generate voice response",
        variant: "destructive",
      });
    }
  };

  const handleVoiceTranscript = (transcript: string) => {
    handleSendMessage(transcript);
  };

  const handleNewChat = () => {
    // Clear current conversation to show welcome screen
    // New conversation will be created when user sends first message
    isNewChatRef.current = true;
    setCurrentConversationId(null);
    setMessages([]);
  };

  const handleSendMessage = async (content: string) => {
    // Clear the new chat flag when sending a message
    isNewChatRef.current = false;
    
    if (!currentConversationId) {
      const conversation = await createConversationMutation.mutateAsync();
      setCurrentConversationId(conversation.id);
      await sendMessage(conversation.id, content);
    } else {
      await sendMessage(currentConversationId, content);
    }
  };


  const isEmpty = messages.length === 0 && !isTyping;

  // If in podcast mode, show the PodcastStudio instead of regular chat interface
  if (mode === "podcast") {
    return (
      <div className="flex flex-col h-full">
        <header className="h-auto border-b px-4 py-3 flex flex-col gap-3 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold" data-testid="text-app-title">
                FABS GPT
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <Select value={provider} onValueChange={(v: any) => setProvider(v)}>
                <SelectTrigger className="w-32" data-testid="select-provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI</SelectItem>
                  <SelectItem value="gemini">Gemini</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="default"
                onClick={handleNewChat}
                data-testid="button-new-chat"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Chat
              </Button>
            </div>
          </div>
          
          <div className="flex items-center justify-center">
            <ModeSelector mode={mode} onModeChange={setMode} />
          </div>
        </header>

        <div className="flex-1 overflow-hidden">
          <PodcastStudio 
            conversationId={currentConversationId} 
            onSendMessage={handleSendMessage}
          />
        </div>
        <ThemeSwitcher />
      </div>
    );
  }

  // Regular chat interface for other modes
  return (
    <div className="flex flex-col h-full pb-20">
      <header className="h-auto border-b px-4 py-3 flex flex-col gap-3 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold" data-testid="text-app-title">
              FABS GPT
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Select value={provider} onValueChange={(v: any) => setProvider(v)}>
              <SelectTrigger className="w-32" data-testid="select-provider">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="openai">OpenAI</SelectItem>
                <SelectItem value="gemini">Gemini</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant={isTalkMode ? "default" : "outline"}
              size="default"
              onClick={() => setIsTalkMode(!isTalkMode)}
              data-testid="button-talk-mode"
            >
              {isTalkMode ? (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Talk Mode
                </>
              ) : (
                <>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Chat Mode
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="default"
              onClick={handleNewChat}
              data-testid="button-new-chat"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Chat
            </Button>

          </div>
        </div>
        
        <div className="flex items-center justify-center">
          <ModeSelector mode={mode} onModeChange={setMode} />
        </div>
      </header>

      <div ref={scrollContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto">
        {isEmpty ? (
          <EmptyState onSuggestionClick={handleSendMessage} />
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-6">
            <div className="space-y-6">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  role={message.role as "user" | "assistant"}
                  content={message.content}
                />
              ))}
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          </div>
        )}
      </div>

      <ScrollToBottom show={showScrollButton} onClick={() => scrollToBottom()} />

      <div className="border-t px-4 py-4 bg-background">
        <div className="max-w-3xl mx-auto">
          {isTalkMode ? (
            <div className="flex items-center justify-center gap-4">
              <VoiceInput onTranscript={handleVoiceTranscript} disabled={isTyping} />
              <span className="text-sm text-muted-foreground">
                Click the microphone to speak
              </span>
            </div>
          ) : (
            <ChatInput onSend={handleSendMessage} disabled={isTyping} placeholder="Type your message..." />
          )}
        </div>
      </div>
      <ThemeSwitcher />
    </div>
  );
}
