import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bot, Plus, Zap } from "lucide-react";

export default function AgentsPage() {
  return (
    <div className="h-full p-6 max-w-6xl mx-auto">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold" data-testid="text-title">
              AI Agents
            </h2>
            <p className="text-muted-foreground mt-1">
              Create autonomous agents to automate tasks and workflows
            </p>
          </div>
          <Button data-testid="button-create-agent">
            <Plus className="h-4 w-4 mr-2" />
            Create Agent
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Example agent cards */}
          <Card className="p-6 hover-elevate cursor-pointer" data-testid="card-agent-0">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Code Generator</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Automatically generates code snippets based on descriptions
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Zap className="h-3 w-3" />
                  <span>Coming soon</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate cursor-pointer" data-testid="card-agent-1">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Content Writer</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Creates blog posts, articles, and marketing copy
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Zap className="h-3 w-3" />
                  <span>Coming soon</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover-elevate cursor-pointer" data-testid="card-agent-2">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Data Analyst</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Analyzes data and generates insights and visualizations
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Zap className="h-3 w-3" />
                  <span>Coming soon</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-8 text-center">
          <Bot className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">Build Custom Agents</h3>
          <p className="text-muted-foreground mb-4 max-w-md mx-auto">
            Create your own AI agents with custom prompts, tools, and workflows to automate repetitive tasks
          </p>
          <Button variant="outline" data-testid="button-learn-more">
            Learn More
          </Button>
        </Card>
      </div>
    </div>
  );
}
