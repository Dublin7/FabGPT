import ChatInput from "../ChatInput";

export default function ChatInputExample() {
  return (
    <div className="max-w-3xl p-6">
      <ChatInput
        onSend={(message) => console.log("Message sent:", message)}
        placeholder="Type your message..."
      />
    </div>
  );
}
