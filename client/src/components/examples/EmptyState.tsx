import EmptyState from "../EmptyState";

export default function EmptyStateExample() {
  return (
    <div className="h-screen">
      <EmptyState onSuggestionClick={(text) => console.log("Suggestion clicked:", text)} />
    </div>
  );
}
