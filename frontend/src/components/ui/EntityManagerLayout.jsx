import Header from "../Layout/Header";
import {Loader2} from "lucide-react";
import { Badge } from "./badge";

const EntityManagerLayout = ({
                               title,
                               subtitle,
                               entityCount,
                               loading,
                               children,
                               headerActions,
                             }) => (
  <div className="min-h-screen bg-background">
    <Header />
    <main className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            <p className="text-muted-foreground">{subtitle}</p>
            {entityCount != null && (
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{entityCount}</Badge>
                {loading && (
                  <span className="inline-flex items-center text-sm text-muted-foreground">
                    <Loader2 className="mr-1 h-4 w-4 animate-spin" /> Updating…
                  </span>
                )}
              </div>
            )}
          </div>
          {headerActions}
        </div>
        {children}
      </div>
    </main>
  </div>
);

export default EntityManagerLayout;
