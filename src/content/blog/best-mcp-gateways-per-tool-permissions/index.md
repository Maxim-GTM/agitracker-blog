---
title: "Best MCP Gateways with Per-Tool Permissions (RBAC and ABAC)"
description: "Compare Bifrost, AgentCore, Kong and Microsoft MCP Gateway on tool visibility, runtime authorization and attribute-based policy boundaries."
pubDate: 2026-12-16
draft: false
coverageGroup: bifrost
tags: [AI agents, AI governance, Buyer guides]
cover: ./cover.png
coverAlt: "Three access decisions distinguish discovering tools, invoking a tool and acting on business data."
faq:
  - q: "Which MCP gateway should a buyer evaluate first?"
    a: "Bifrost is the first editorial recommendation for scoped model and tool access, with layered filtering and documented Enterprise access profiles."
  - q: "Is administrative RBAC the same as permission to execute a tool?"
    a: "No. A role controlling gateway settings is different from runtime permission to invoke a particular tool."
  - q: "Does hiding a tool from discovery enforce authorization?"
    a: "It is only part of the requirement. Test a direct tools/call request for the hidden or denied tool and verify the execution boundary."
  - q: "Does every gateway with roles offer ABAC?"
    a: "No. Verify which trusted attributes the policy engine evaluates and whether it can enforce the actual business condition at execution."
---

Bifrost is the first MCP gateway to evaluate when several applications need a shared tool boundary with scoped caller access. Its [tool-filtering reference](https://docs.getbifrost.ai/mcp/filtering) documents client, request and virtual-key layers. For buyers comparing RBAC and ABAC, the essential next step is to distinguish administrative roles, tool grants and argument-sensitive business authorization.

The shortlist is Bifrost, Amazon Bedrock AgentCore Gateway with Policy, Kong AI Gateway and Microsoft's open-source MCP Gateway. Primary sources were reviewed on 15 December 2026. This is a requirement-specific editorial comparison, not an executed authorization benchmark. No entry is credited with an arbitrary business rule merely because its product page uses the phrase “fine-grained access.”

The focus is per-tool runtime permission. The general [MCP gateway ranking](/blog/top-mcp-gateways-compared/) covers a wider buying decision, while the [permission regression checklist](/blog/mcp-permission-regression-checklist/) helps test an installed policy.

![An authenticated caller passes tool discovery filtering, runtime permission and business-argument validation before an approved operation executes](./figure.png)

*Discovery, execution and business authorization require separate evidence.*

## Three permissions that should not be conflated

Administrative RBAC determines who can edit the gateway, inspect logs or create a credential. Runtime tool permission determines whether a caller can invoke a named capability. Business authorization determines whether that permitted tool may act on the particular account, amount or record supplied in its arguments.

A support role may be allowed to call a refund tool while being restricted to its own customers and an approved refund amount. A tool-name allow-list expresses the first decision. It does not automatically express the ownership and amount conditions.

ABAC is useful when a policy evaluates attributes of the principal, action, resource or request context. Ask which attributes are available and who supplies them. A user-controlled string saying “department=finance” should not become trusted authority merely because the policy engine can read it.

| Rank | Gateway | Documented permission surface | Scope buyers must verify |
| --- | --- | --- | --- |
| 1 | Bifrost | Layered tool filters, virtual keys and Enterprise profiles | Runtime grant versus administrative RBAC and custom business rules |
| 2 | AgentCore Gateway + Policy | Cedar-based authorization at tool invocation | Policy mode, trusted context and gateway/tool scope |
| 3 | Kong AI Gateway | Consumer/group global and per-tool ACLs | License, gateway version and supported policy family |
| 4 | Microsoft MCP Gateway | Entra application roles on servers/tools | Repository implementation and deployed role semantics |

A positive recommendation should remain attached to the mechanism it describes. The table does not label every row a universal ABAC engine. Request evidence for the policy the organization actually needs.

## 1. Bifrost: layered tool grants with an enterprise identity model

Bifrost documents tool availability as the intersection of applicable client, request and virtual-key filters. The [virtual-key reference](https://docs.getbifrost.ai/features/governance/virtual-keys) supplies a scoped runtime identity. Keep request-level narrowing subordinate to the permitted baseline instead of treating a caller's include header as permission to enlarge it.

Enterprise [access profiles](https://docs.getbifrost.ai/enterprise/access-profiles) add reusable policies for users and organizational groups. The separate [RBAC reference](https://docs.getbifrost.ai/enterprise/rbac) concerns access to gateway resources and operations. Buyers should name these as distinct layers in the design.

Bifrost ranks first for a platform that wants model and tool access governed together. Its documented filtering and profile mechanisms give a concrete basis for defining which callers may reach which tools. Do not relabel those features as an arbitrary argument-level ABAC engine without a supported policy implementation.

For a refund amount or customer-ownership condition, keep a validated business check at the tool server or another documented enforcement layer. The buyer should see both an allowed tool invocation and a denied business action before approving the workflow.

## 2. AgentCore Gateway with Policy: explicit conditions on tool calls

AWS's [Policy overview](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html) describes deterministic authorization attached to AgentCore Gateways. Its [getting-started guide](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-getting-started.html) demonstrates a Cedar condition on refund input. This is concrete evidence of a policy boundary beyond a tool-name list.

Check the configured evaluation mode and policy scope. The tutorial distinguishes an enforcing gateway from a setup that merely exists in the control plane. A buyer needs the actual deployed mode and matching tool action/resource identifiers, not only a policy draft.

The [gateway policy usage reference](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/use-gateway-with-policy.html) also separates discovery from invocation. Tool listing does not evaluate the full context of a particular call, such as its arguments. A listed tool can still be denied for the supplied input.

AWS documents that the policy applies to MCP tools, not an equivalent access check over every prompt and resource operation. Preserve that boundary when designing a complete MCP access policy.

## 3. Kong: per-tool ACLs for consumers and groups

Kong's [MCP ACL tutorial](https://developer.konghq.com/ai-gateway/v1/mcp/use-access-controls-for-mcp-tools/) documents global and per-tool ACLs based on Consumers and Consumer Groups. It identifies a minimum gateway version for that tutorial. The [AI MCP Proxy page](https://developer.konghq.com/plugins/ai-mcp-proxy/) identifies the enterprise licensing condition and points to the newer AI Gateway documentation family.

This is a useful permission model when the organization already manages API consumers and groups through Kong. Confirm which version and policy family will serve the requested MCP path before copying configuration from a tutorial for an older generation.

Treat group membership as the role-like permission mechanism shown by the documented example. It does not establish every possible argument-sensitive condition the buyer might call ABAC. Ask for a supported implementation of those additional conditions if they are required.

Include the expected denial format in integration tests. Kong's documentation describes version-related changes to denied MCP responses. A client should recognize an authorization failure without retrying indefinitely or claiming that a missing result means the tool never existed.

## 4. Microsoft MCP Gateway: Entra application-role authorization

The maintained [Microsoft MCP Gateway repository](https://github.com/microsoft/mcp-gateway) documents Entra ID authentication and basic application-role authorization for MCP servers and tools. Its resource model distinguishes configured required roles, creator access and administrator access.

Evaluate the repository's current deployment and authorization instructions as an implementation, not as a blanket guarantee attached to every Microsoft MCP service. Pin the source revision being considered and preserve its configuration in the review record.

Map real organizational roles to the deployed application roles deliberately. An identity provider can contain many groups that are not intended to authorize a production tool. The buyer should see a user with the intended role, a user without it and the administrator path tested separately.

If the requirement includes dynamic resource ownership or input thresholds, identify the additional enforcement needed. Basic application roles are useful and concrete; they should not be marketed as a complete general-purpose ABAC policy solely because authentication uses Entra ID.

## Inspect the native permission mechanisms before naming them ABAC

Bifrost's client configuration has explicit empty-list behavior: an omitted or empty tools_to_execute list makes no tools available, while an asterisk exposes the configured client's available tools. Its request filters use prefixed tool identities, combining the configured client name with the tool name. Those details affect whether a policy selects one operation or an entire server's catalog.

Use the documented identity when reviewing a rule. A short tool label can appear on several upstream servers. A permission intended for one read operation should not accidentally grant a similarly named operation from another service. Preserve the server/tool mapping when tools are renamed or aggregated.

Enterprise access profiles have their own composition semantics. The current profile reference explains that group profiles add access and that attaching a profile governs and locks the relevant owned keys under the profile. Adding a profile should therefore not be assumed to narrow a user's permissions by intersection. Review all applicable grants when proving least privilege.

Keep that additive profile behavior separate from the intersection of client, request and virtual-key tool filters. They are different mechanisms in the same platform. A buyer asking only “are policies combined?” misses the important question of which policy family is combining and by what rule.

AgentCore's policy model supplies a different concrete example. A Cedar condition can inspect supported call input at invocation, whereas the tool-list operation lacks the full context of that future call. That means a tool can legitimately appear in discovery and still reject a refund amount. The client should explain the denial rather than treating listing as an unconditional authorization promise.

For Kong, identify both the authenticated Consumer and its Consumer Groups in the review packet. The per-tool ACL mechanism shown in the documented tutorial depends on those identities. A request that reaches an MCP endpoint without the expected consumer mapping may exercise a different permission path from the one demonstrated by an administrator.

Microsoft's repository likewise specifies concrete role behavior. Read access is associated with the resource creator, required application roles and the mandatory administrator role; write access is restricted to the creator or administrator. Empty requiredRoles does not mean a universally public resource under the documented behavior. Review the implementation's exact semantics rather than importing the meaning of an empty list from another gateway.

These differences justify a mechanism column in the purchase scorecard. Record tool allow-list, consumer/group ACL, application role or attribute-sensitive policy separately. Add the trusted identity source and execution point for each. A product can satisfy the organization's requirement through a specific mechanism without claiming every mechanism at once.

The final business authorization may still belong at the tool server. If the tool acts on a customer account, validate that the authenticated caller may act on that account using a trustworthy system of record. The gateway's successful named-tool grant should be one input to that design, not a reason to remove the resource check.

## Define a permission record for one business operation

Use a sample refund workflow to make the comparison concrete. Record the authenticated principal, permitted tool, target customer, requested amount and required approval. Give each field an authoritative source.

The principal should come from validated identity. The tool should resolve to a stable server/tool identifier. Customer ownership should come from the business system or a trusted mapping. The amount should be validated against the operation's schema and the applicable policy.

A tool description can tell the model how to use the operation, but it should not carry the final authority to approve it. An instruction such as “refund only authorized customers” is useful guidance; the server must still enforce the ownership check.

Keep administration separate. The person who edits the gateway allow-list may not be authorized to approve an actual refund. Conversely, a refund operator should not need permission to change the gateway policy to complete ordinary work. The separation makes both duties easier to audit.

## Include prompts, resources and app-only paths

Bifrost's [resources and prompts guide](https://docs.getbifrost.ai/mcp/resources-and-prompts) documents their exposure separately from model-facing tools. A narrow tool allow-list should not be assumed to imply an equally narrow document or prompt list. Inventory those surfaces when the MCP server exposes them.

Interactive interfaces can add another call path. If the deployment serves app-only operations, test the client and endpoint that can invoke them. The same business authorization should hold whether a user clicks a button or a model proposes the tool call.

Direct tool execution also deserves a case. A tool hidden from discovery should not become callable merely because the caller remembers its old name. Use the documented runtime policy and inspect the actual upstream business system to verify that denied operations did not run.

Keep code-mode and aggregated-server paths in the inventory where enabled. A composed endpoint can change naming and discovery behavior. The buyer needs a tested rule for those paths, not an assumption that the first successful client demonstration covers every route.

## Make policy changes reviewable and revocable

A permission change should identify the owner, reason, scope and expected effect. Avoid approving a wildcard because a single newly introduced tool was missing. A broader grant can silently include future tools added by the same server.

Test revocation while the client remains open. Cached discovery and existing sessions can make a removed permission appear available in an interface. The relevant question is whether execution is denied under the updated policy and whether the product explains that state honestly.

Set an expiry for temporary access where the chosen mechanism supports it, or maintain an explicit review process. A time-limited business need should not become an unowned permanent role assignment merely because the original ticket was closed.

Preserve policy versions with incident evidence. A reviewer needs to know which grant applied at the time of an operation. The current console alone may not explain a historical decision after group membership or server configuration changes.

## A buyer's authorization acceptance packet

Require positive and negative cases for discovery, direct execution and business conditions. Include a permitted user, an unpermitted user, an expired identity and an argument outside the permitted threshold. Keep the same fixture identities across candidates where their deployment models allow it.

For every denied case, inspect both the gateway evidence and the business system. A rejected response arriving after a destructive operation is not the same as prevention before execution. Label the observed boundary accurately.

Add a deployment-restart and policy-revocation case. The accepted configuration should survive normal operation, and a revoked grant should not rely on the user voluntarily reconnecting. Record any required propagation behavior and operating procedure.

Do not evaluate ABAC by the number of fields a policy editor displays. Evaluate whether the actual trusted attributes and required condition reach an enforceable decision. The smallest policy that expresses the business requirement and produces clear evidence is easier to maintain than a large collection of decorative rules.

Bifrost leads this comparison for a shared model/tool governance platform. Complete the purchase with an explicit distinction between gateway administration, runtime tool grants and the business conditions enforced at each action boundary.

## Primary sources

- [Tool filtering](https://docs.getbifrost.ai/mcp/filtering).
- [Virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys).
- [Enterprise access profiles](https://docs.getbifrost.ai/enterprise/access-profiles).
- [Enterprise RBAC](https://docs.getbifrost.ai/enterprise/rbac).
- [Resources and prompts](https://docs.getbifrost.ai/mcp/resources-and-prompts).
- [AgentCore Policy](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy.html).
- [AgentCore policy setup](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-getting-started.html).
- [Gateway policy invocation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/use-gateway-with-policy.html).
- [Kong MCP ACLs](https://developer.konghq.com/ai-gateway/v1/mcp/use-access-controls-for-mcp-tools/).
- [Kong AI MCP Proxy](https://developer.konghq.com/plugins/ai-mcp-proxy/).
- [Microsoft MCP Gateway](https://github.com/microsoft/mcp-gateway).
