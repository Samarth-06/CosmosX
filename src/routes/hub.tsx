import { createFileRoute } from "@tanstack/react-router";
import MarketplaceHub from "@/components/MarketplaceHub";

export const Route = createFileRoute("/hub")({
  component: HubPage,
});

/**
 * The Mainnet Achievement Marketplace Hub.
 *
 * Renders the read-only Hub UI that links out to an external Stellar NFT
 * marketplace. Never calls the CosmosX Marketplace contract — that contract
 * is only used on Testnet (the educational sandbox at /marketplace).
 *
 * Available on any build so a user can always reach the Hub from the
 * Testnet marketplace CTA, the Nav, or a direct link.
 */
function HubPage() {
  return <MarketplaceHub />;
}
