---
title: "MCP Apps explained: interactive interfaces inside agent conversations"
description: "Build an MCP Apps rollout around UI resources, client capabilities and app-only tools, with Bifrost endpoint choices and a practical acceptance plan."
pubDate: 2026-12-10
draft: false
coverageGroup: bifrost
tags: ["MCP", "AI interfaces", "Guides"]
cover: ./cover.png
coverAlt: "Three panels connect a tool result, an app interface and a server endpoint for app-only calls."
faq:
  - q: "What does an MCP App add to a tool?"
    a: "It associates a tool with an interactive interface that an MCP Apps-capable client can display, while retaining a text result."
  - q: "Which Bifrost endpoint supports app-only tools?"
    a: "Use the server-specific /mcp/<slug> endpoint with an MCP Apps-capable 2026-07-28 client for the documented full path."
  - q: "Can a model call app-only tools through chat completions?"
    a: "Bifrost documents that app-only tools are not offered to models through chat completions, the Responses API or code mode."
  - q: "What should a client without MCP Apps support receive?"
    a: "A useful text result. Design the application so the user can still understand the outcome without the interactive UI."
---

An agent can describe a budget, but an interactive budget table can let the user inspect line items, change assumptions and see the relevant totals directly. MCP Apps bring that interface into an agent conversation. The engineering task is to preserve the tool's access rules and business contract while adding a second way to interact.

Bifrost's [MCP Apps documentation](https://docs.getbifrost.ai/mcp/apps) describes tools associated with `ui://` HTML resources. For full app-only tool support, use a server-specific `/mcp/<slug>` endpoint with an MCP Apps-capable `2026-07-28` client. Shared and Virtual MCP endpoints can expose interfaces but do not serve app-only tools. Models receive plain tools, not those app-only operations. Clients without Apps support receive text results. Resource allow-lists still apply; keep the server out of code mode when serving its apps.

This guide proposes a budget-planning rollout. It is an interface and acceptance design based on current documentation, not a report of a deployed sample or a claim that every agent host supports MCP Apps.

![A tool result reaches either a text client or an interactive app, with app-only calls returning to the server-specific endpoint](./figure.png)

*Keep the readable result, interactive interface and authorized business action aligned.*

## Start with a result worth interacting with

A budget-planning tool is a good example because its output has a stable structure: line items, assumptions, totals and a revision. The initial tool call can calculate a proposed event budget. The interface can help the user inspect categories and adjust tentative inputs.

Define the result before designing the widget. Include the currency, the relevant time period, a revision identifier and the assumptions behind the total. Without those fields, an attractive table can still mislead the user.

Write the text result at the same time. A user on a non-Apps client should learn the total, the major assumptions and any unresolved questions. The text does not need to reproduce every interaction, but it should convey the actual outcome.

Distinguish editing a local proposal from committing a purchase. Moving a slider to compare catering options should not silently create an order. Give consequential actions a clear label and enforce the relevant permission on the server.

## Separate model tools from interface tools

The model might need a tool that creates a budget proposal from the user's requirements. The interface might need a refresh operation or a way to load the next page of line items. Those are different consumers with different purposes.

| Operation | Intended consumer | Proposed contract |
| --- | --- | --- |
| Create proposal | Model or user-directed tool flow | Produce a versioned budget with text summary |
| Refresh displayed totals | Interactive app | Recalculate the current proposal revision |
| Load another category | Interactive app | Return authorized line items only |
| Request approval | Explicit workflow | Record the exact revision submitted for review |
| Commit purchase | Authorized business action | Validate approval and return an external reference |

This is a design table, not a claim that Bifrost creates these tools automatically. The MCP server implements them and declares their intended visibility. The gateway carries the documented tool and resource behavior.

The separation also improves maintenance. A model-facing tool description can explain the business task without exposing every button callback. An interface can evolve its display operations without turning each UI affordance into a new model decision.

## Choose the endpoint from the interaction

For the proposed budget app, a refresh button calls an app-only operation. That requirement makes endpoint choice material. Configure the supporting client against the server-specific endpoint described in the documentation and verify its negotiated version and Apps capability.

Do not stop after seeing the first interface render. The initial tool result may display while a subsequent app-only call fails on an unsuitable endpoint. Test the complete interaction that the product promises.

For an organization with multiple MCP servers, use the server's actual configured endpoint slug. Do not assume it is identical to a display name copied from an article. Confirm any configured base path in the deployed gateway.

AGI Tracker's [MCP gateway versus direct connections guide](/blog/mcp-gateway-vs-direct-connections/) explains the broader traffic pattern. The important choice here is more specific: whether the client needs only the initial interface or also needs app-only operations to function.

## Verify resources and credentials together

An app can fail because its HTML resource is not exposed even when the caller can execute the main tool. Treat the tool and its required UI resources as one release unit. Record which resources the interface loads and keep the allow-list aligned with that list.

The credential should authorize the intended caller to reach the server. A UI should not gain broader data access merely because it runs inside a conversation. The server must still evaluate which budget and customer the user can inspect.

Avoid placing secrets in the HTML or in client-visible configuration. If the interface needs server data, use the application's authorized tool or resource flow. A convenient widget is not a reason to distribute a backend credential.

For identity background, read the [MCP authentication guide](/blog/mcp-authentication/). The visual layer does not remove the distinction between authenticating to the gateway and authorizing the upstream business operation.

## Design a useful text fallback

Imagine the user opens the same conversation in a client that does not show the app. The tool should return a summary such as the proposed total, the three largest categories and the unresolved assumption about attendee count. That gives the conversation continuity.

Do not return only “Open the widget.” Such a result makes the tool dependent on a presentation capability that may be absent. The underlying business information should remain understandable in text.

The fallback should also identify whether changes were saved. If the interface edits a proposal, include the resulting revision in the final tool result or other application evidence. A user should not confuse an unsaved scenario with the approved budget.

Test screen-reader use and keyboard interaction in the supporting host. A compact chart may be visually helpful while hiding essential amounts from users who navigate differently. Use clear labels and provide the same important values in a readable structure.

## Keep display state distinct from business state

A selected tab or a collapsed category is interface state. A changed attendee count may be a draft input. An approved total is business state. Store and name these categories explicitly in the application design.

For the budget example, the user can compare two scenarios without overwriting the approved proposal. The interface should show which revision is current and whether a displayed number belongs to a draft. If another user edits the proposal, detect the revision mismatch before saving.

This matters in conversations because several turns may refer to “that budget.” A stable proposal ID and revision let the agent and interface refer to the same object. A screenshot or chart alone is a weak substitute for that identity.

On reconnection, reload the authoritative business record. Do not assume that the interface's cached total remains correct after permissions, source prices or approvals change. Make freshness visible where it affects a decision.

## Review the action boundary

Suppose a user clicks “Submit for approval.” The server should record the revision and the requesting identity, then return a review reference. If the same button is clicked twice, the application should avoid creating confusing duplicate review requests.

A purchase button needs a stronger business contract. Validate the approved revision, the allowed amount and the target account. The UI label should describe the action clearly. A visually small button can still trigger a large external effect.

Do not ask the model to infer authorization from the presence of the interface. Visibility and permission are related but separate questions. The server should enforce the final action regardless of how the request was initiated.

Where the workflow needs missing user input, use the supported interactive mechanism and validate the completed answer. The companion guide to [multi-round-trip tool questions](/blog/mcp-tools-follow-up-multi-round-trip/) explains that protocol flow separately from an embedded app interface.

## Build an acceptance matrix

Test at least four client situations: an Apps-capable client on the intended endpoint, a text-only client, a client with insufficient permission and a client whose protocol or endpoint does not support the complete interaction. Record the exact configuration used.

Within the app, test initial render, refresh, empty results, expired credentials and an attempted action against an outdated revision. Include a server error so that the UI can explain what failed without displaying a false success state.

Inspect the server's actual records after each consequential action. The acceptance condition is that the approved revision and authorized user produced the intended business result once. An animation or success badge is only a presentation of that result.

Also test two servers with similarly named tools or resources in the gateway configuration. Use the documented naming and routing behavior rather than relying on a short name being globally unique. Keep the chosen endpoint explicit in the deployment instructions.

## Review the resource bundle as part of access control

The [resources and prompts reference](https://docs.getbifrost.ai/mcp/resources-and-prompts) explains how server resources are exposed through the gateway. For the budget app, inventory the HTML resource and any data resource the interface needs. Treat a missing allow-list entry as a configuration failure, rather than broadening access to every resource to make the first demo work.

Use the [virtual-key reference](https://docs.getbifrost.ai/features/governance/virtual-keys) when assigning caller access. In a pilot, create a credential scoped to the intended server and workload. Keep separate test users for a permitted budget and a budget the caller must not see.

Exercise both users against the same interface. The denied case should not reveal sensitive totals in an initial render, an error message or a cached view. Inspect the underlying responses as well as the visible page. An empty table is not evidence of isolation if the client already received the full dataset.

## Make a changed proposal legible in a conversation

Suppose the user asks the agent to reduce the budget while the app is open. The resulting proposal may have a new revision. Decide whether the existing app refreshes to that revision or remains a view of the older one, then label the choice clearly.

For collaborative workflows, show a conflict when another actor saves a new revision before the current user submits changes. Preserve the user's draft inputs long enough to explain what needs review. Silently overwriting the newer proposal can lose work even when every individual tool call was authorized.

Keep conversational references specific. A reply such as “I reduced proposal B17 revision 4 to the requested amount” is easier to reconcile with the interface than an unqualified “updated.” The exact wording can vary; the stable identity and revision should not.

When exporting an artifact, include the assumptions and revision with the visible totals. A chart copied into a planning document can outlive the conversation in which its caveats were explained. The export should remain interpretable on its own.

These checks make the interface useful beyond the initial demonstration. They align what the user sees, what the agent says and what the server stores. The gateway routing is one necessary part of that path; revision handling and truthful presentation remain application responsibilities.

## Decide what the app must never imply

A budget view should not imply that its displayed prices are guaranteed supplier offers. Show whether totals come from estimates, current quotes or accepted orders. The agent's text result should use the same distinction, so the interface does not appear more authoritative than the data behind it.

If an app offers a scenario comparison, label the assumptions changed in each scenario. A lower total obtained by reducing attendee count is different from a lower total obtained by finding a cheaper supplier. The person approving the proposal needs that explanation before acting.

Make empty and partial results truthful. If catering data is unavailable, do not show a complete-looking total that omits catering without explanation. Return an incomplete status and identify the missing category in both the interface and text fallback.

These are product requirements for the proposed app, not extra protocol guarantees. They are worth testing because the interactive format can make provisional data feel final. A well-designed interface helps the user inspect uncertainty instead of hiding it behind a polished chart.


## Release the tool and interface as one contract

Version the server behavior, UI resource and text result together. Keep a small change log describing any new app-only operations and the client capability they require. A change that works in one host may need an updated compatibility check in another.

The rollout can begin with read-only interaction: sorting line items, inspecting assumptions and refreshing a proposal. Add write operations after the identity, revision and duplicate-request behavior has been validated.

MCP Apps are valuable when the interface helps a person make a better decision while preserving a clear operational boundary. Bifrost supports the documented routing and visibility path; the server and client must still deliver an accessible, authorized and truthful product experience.

## Primary source

- [MCP Apps](https://docs.getbifrost.ai/mcp/apps), reviewed 10 December 2026.
- [Resources and prompts](https://docs.getbifrost.ai/mcp/resources-and-prompts).
- [Virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys).
