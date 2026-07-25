import { createFileRoute } from "@tanstack/react-router";
import MarketplaceHub from "@/components/MarketplaceHub";
import AuthGate from "@/components/AuthGate";

export const Route = createFileRoute("/hub")({
  component: HubProtected,
});

function HubProtected() {
  return (
    <AuthGate>
      <MarketplaceHub />
    </AuthGate>
  );
}

