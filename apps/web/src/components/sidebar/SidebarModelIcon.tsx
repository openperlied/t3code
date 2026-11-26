import { ProviderDriverKind } from "@t3tools/contracts";
import { providerInstanceInitials } from "@t3tools/client-runtime/state/provider-instance-display";
import { ProviderInstanceIcon } from "../chat/ProviderInstanceIcon";
import geminiLogo from "../mcp/logos/gemini.png";
import type { SidebarProviderEntry } from "./SidebarThreadRow";

// The same model can run through several agents, including Pi, Cursor and OpenCode.
function modelBrand(name: string) {
  const model = name.split("/").at(-1)?.trim() ?? "";
  if (/^(?:gpt|chatgpt|codex|o[1-9])(?:[-.\s:]|$)/i.test(model)) return "openai";
  if (/^(?:(?:[\w-]+\.)?anthropic\.)?(?:claude|opus|sonnet|haiku|fable)(?:[-.\s:]|$)/i.test(model))
    return "claudeAgent";
  if (/^gemini(?:[-.\s:]|$)/i.test(model)) return "gemini";
  if (/^grok(?:[-.\s:]|$)/i.test(model)) return "grok";
  if (/^composer(?:[-.\s:]|$)/i.test(model)) return "cursor";
  if (/^muse(?:[-.\s:]|$)/i.test(model)) return "muse";
  return null;
}

export function SidebarModelIcon(props: {
  model: string;
  name?: string | undefined;
  provider: SidebarProviderEntry | null;
}) {
  const label = props.name ?? props.model;
  const brand = modelBrand(props.model) ?? modelBrand(label);
  const driver = brand ? ProviderDriverKind.make(brand) : props.provider?.driverKind;
  return (
    <span
      role="img"
      aria-label={label}
      className="inline-flex size-3.5 shrink-0 items-center justify-center"
    >
      {brand === "gemini" ? (
        <img src={geminiLogo} alt="" className="size-full rounded-sm" />
      ) : driver ? (
        <ProviderInstanceIcon
          driverKind={driver}
          displayName={props.provider?.displayName ?? label}
          acpRegistryAgentId={props.provider?.acpRegistryAgentId}
          acpRegistryIconUrl={props.provider?.acpRegistryIconUrl}
          size="compact"
        />
      ) : (
        <span aria-hidden className="text-3xs font-semibold text-muted-foreground">
          {providerInstanceInitials(label)}
        </span>
      )}
    </span>
  );
}
