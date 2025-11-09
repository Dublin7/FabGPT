import ChatMessage from "../ChatMessage";

export default function ChatMessageExample() {
  return (
    <div className="space-y-6 p-6 max-w-3xl">
      <ChatMessage
        role="user"
        content="Hello! Can you help me build a web application?"
        timestamp="2:30 PM"
      />
      <ChatMessage
        role="assistant"
        content="Of course! I'd be happy to help you build a web application. What kind of application are you thinking about creating?"
        timestamp="2:30 PM"
      />
      <ChatMessage
        role="user"
        content="I want to create a task management app with real-time updates."
        timestamp="2:31 PM"
      />
    </div>
  );
}
