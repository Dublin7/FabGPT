import ChatHeader from "../ChatHeader";

export default function ChatHeaderExample() {
  return (
    <ChatHeader onNewChat={() => console.log("New chat clicked")} />
  );
}
