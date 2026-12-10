---
title: "MCP tools that ask follow-up questions: multi-round-trip requests"
description: "Design an MCP tool that requests missing input before acting, with protocol requirements, Bifrost configuration and a concrete deployment flow."
pubDate: 2026-12-10
draft: false
coverageGroup: bifrost
tags: ["MCP", "AI agents", "Tutorials"]
cover: ./cover.png
coverAlt: "A pending tool question reaches the user before an answered request is validated and executed."
faq:
  - q: "Which protocol version does Bifrost require for these questions?"
    a: "Both the client-facing connection and upstream server connection must use MCP 2026-07-28, with matching question capabilities."
  - q: "Can agent mode or code mode display these questions to a user?"
    a: "The documented Bifrost paths do not pass user questions through agent mode, code mode or direct tool execution."
  - q: "Does a question count as a completed business action?"
    a: "No. A tool round requesting input should remain pending in the application until the server completes the intended operation."
  - q: "Should the server trust an environment supplied by the model?"
    a: "No. Validate the selected environment against caller permissions and business rules before executing a deployment."
---

A deployment tool should ask which environment to use when that information is missing. Guessing creates an operational risk; failing with an unexplained validation error creates a poor user experience. Multi-round-trip requests provide a protocol-level way to return the missing question, collect the answer and call the tool again.

Bifrost's [multi-round-trip documentation](https://docs.getbifrost.ai/mcp/multi-round-trip-requests) describes this flow for MCP `2026-07-28`: the server returns questions, the client collects answers and retries. Both connections must use that version; upgraded upstream configurations may retain the older maximum until changed. Use HTTP or STDIO upstream. The client must declare support for the requested form or URL questions. Sampling and filesystem roots are not forwarded.

The following walkthrough is a proposed deployment-tool design based on those documented boundaries. The configuration fragment uses documented field names; the tool flow is conceptual, not a tested wire-format implementation or a claim that AGI Tracker deployed an MCP server.

![Tool call requests an environment, the client asks the user, then the answered call reaches the server](./figure.png)

*Missing information should make the operation pending, with authorization checked again before execution.*

## Choose a question that belongs to the tool

Consider a tool named `deploy_release`. It accepts a release identifier and an environment. The user asks, “Deploy the approved release,” and the agent supplies the release identifier but leaves the environment unspecified.

The server is the right place to decide whether it has enough information. It knows which release exists and what environments the authenticated caller can use. The language model should not invent the missing environment merely to satisfy a required argument.

The question should be precise: “Which environment should receive release R42?” Present only choices the caller can request, and explain whether selecting one initiates the deployment or leads to a separate confirmation. Do not make the user infer whether “production” is a preview, a plan or an immediate action.

Keep informational questions distinct from approval. Selecting an environment establishes a target. Authorizing a deployment establishes permission to perform a particular action against that target. A workflow may need both, depending on the user's original instruction and the organization's release policy.

## Trace the complete call

| Stage | Actor | Proposed behavior |
| --- | --- | --- |
| Initial call | MCP client | Sends release ID under the caller's identity |
| Input check | Tool server | Finds the environment missing; performs no deployment |
| Question | Server through gateway | Requests the supported environment choice |
| User interaction | MCP client | Shows the release and collects the answer |
| Answered call | Client through gateway | Calls again with the answer and continuation information |
| Final validation | Tool server | Rechecks release status, permission and target |
| Completion | Tool server | Executes once and returns the deployment reference |

Treat continuation information as protocol-managed data, not text for the model to reconstruct. An application should preserve the association between the question and the originating operation. If the user answers after the release has been withdrawn, the server should evaluate the current state before acting.

A useful final result includes a stable deployment identifier and the selected target. A conversational “Done” is insufficient evidence for a release-management system that needs to locate the operation later.

## Configure the upstream protocol boundary

Use the exact deployed version's configuration reference and verify the negotiated protocol. This fragment illustrates the documented settings, with a reserved example domain that must be replaced by the real MCP server:

```json
{
  "mcp": {
    "max_protocol_version": "auto",
    "client_configs": [
      {
        "name": "deploy",
        "connection_type": "http",
        "connection_string": "https://deploy.example.com/mcp",
        "tools_to_execute": ["*"],
        "max_protocol_version": "auto"
      }
    ]
  }
}
```

The wildcard is useful for showing the configuration shape; for a production deployment service, select the intended tools and caller scopes. Do not expose administrative operations simply because they share the same upstream server.

Also verify the client-facing connection. A working upstream connection does not establish that the chat host supports the question type. Record the client version and negotiated protocol in the integration test evidence.

AGI Tracker's [MCP authentication guide](/blog/mcp-authentication/) covers the identity boundaries involved in reaching a tool. A successful question exchange still needs those boundaries to be configured correctly.

## Keep user waiting time separate from execution time

Design the application so that waiting for a user does not look like a hung deployment. The visible status should say what input is missing and which operation is waiting. The user may leave the conversation and return later; the workflow should have a defined expiry policy.

A proposed expiry rule might invalidate a pending environment choice when the approved release changes. Another might require a new approval after a fixed review window. These are application decisions, not defaults promised by the protocol.

Avoid keeping scarce deployment resources reserved while waiting for an answer unless the business process explicitly requires a reservation. If a reservation is necessary, show its expiry and define how to release it when the user cancels.

The final answered call is a new opportunity to enforce policy. Recheck that the caller is still authorized, the release is still available and the environment is still an allowed destination. An earlier question should not become a permanent authorization token.

## Handle clients that cannot ask

Bifrost documents user-question errors for agent mode, code mode, direct tool execution and unsupported clients. Do not build a deployment experience assuming that every model-facing API can suddenly display a form. Choose a genuine interactive MCP client for this workflow.

For an unattended process, make the required target explicit at job creation and validate it before launching. If input is missing, mark the task blocked and provide an approved way to supply it. The unattended worker should not answer its own authorization question.

For an account-connection URL, display it in the user experience supported by the client and explain the purpose of the connection. The server should verify the resulting account association before continuing. A URL appearing in an error message is not itself proof that the account was connected.

The [gateway versus direct connection guide](/blog/mcp-gateway-vs-direct-connections/) helps explain where an interactive host sits in the traffic path. The gateway can pass supported exchanges; the client owns the actual user interaction.

## Make cancellation a first-class result

A user can decline to provide an answer, choose to abandon a release or close the client. Give these outcomes a defined meaning in the application. Pending operations should not quietly become deployments after an unrelated later message.

The server should distinguish “missing input,” “user cancelled,” “authorization denied” and “deployment failed.” These states lead to different recovery actions. Retrying a cancelled operation is not the same as retrying a temporary network failure.

For the deployment example, cancellation should leave no deployment reference in the business system. A failed deployment may have a reference and partial infrastructure state that needs investigation. Store enough evidence to tell those cases apart.

If the client sends the answered call twice, use the deployment system's documented duplicate-prevention mechanism or reconcile the operation by its stable identifier. Protocol round trips do not remove the need to reason about business effects.

## Test the supported path and the rejection path

Build an acceptance matrix before releasing the tool. Include a complete initial call that needs no question, an incomplete call with a supported form, a URL-based account connection and a client without the required capability.

Test expired releases, revoked access and an answer outside the allowed choices. Include cancellation and duplicate answered calls. These cases exercise the tool's contract more effectively than only demonstrating the happy-path question in a screenshot.

For each case, inspect both the conversation and the deployment system. The primary acceptance condition is that a deployment occurs only for the intended release, environment and authorized caller. A well-rendered form is useful evidence about the interface, but not the whole outcome.

Bifrost links rounds in MCP Logs. Payload visibility depends on content logging, so decide deliberately what input is retained. Avoid recording secrets in a question merely to make debugging easier. A question should normally request a choice or an approved connection flow, not ask the user to paste credentials into ordinary text.

## Diagnose a failed follow-up without changing the business request

When a capable-looking client receives an error, check the two protocol connections separately. The [server connection reference](https://docs.getbifrost.ai/mcp/connecting-to-servers) documents transport and maximum protocol version settings. Verify the upstream server's negotiated version, then verify the client-facing version and its declared question capabilities. A client supporting forms does not establish support for URL questions.

Keep the test operation non-destructive while diagnosing. A deployment validation tool can report which release and environment it would accept without creating infrastructure. Once the interaction works, repeat the complete authorization and execution test in a sandbox environment.

Do not repair a capability mismatch by asking the model to fabricate an answer. If the user-facing client cannot handle the required exchange, provide a compatible client or redesign the workflow to collect the input before invoking the tool.

The [tool execution reference](https://docs.getbifrost.ai/mcp/tool-execution) helps distinguish direct execution from the interactive gateway path. Record which path the application actually uses. This prevents an integration team from testing a conversational MCP client and then shipping an unattended API caller with different behavior.

## Decide what an operator can learn from a round

A pending question may contain an environment name, account reference or business choice. An answer may reveal information the organization does not want distributed through every observability system. Review the [content logging controls](https://docs.getbifrost.ai/features/observability/content-logging) before enabling payload capture for debugging.

For the deployment tool, the operator usually needs the release identifier, operation status and selected environment. The operator rarely needs a pasted credential or an unrelated conversation transcript. Keep the question focused so that the audit record remains understandable and appropriately limited.

Link the business operation to its rounds in the application's evidence. A user who has not yet answered should see a pending operation; an operator should be able to distinguish it from an active deployment. When the final call succeeds, store its deployment reference alongside the original release and target.

If a round expires, show that clearly in the client and reject stale continuation data according to the server's contract. Ask the user to begin a fresh choice when needed. This is better than silently applying an old answer to a newly approved release.

For incident review, reconstruct the sequence from the missing input to the final accepted action. The useful question is whether the authorized user selected the intended target and the server acted on that selection once. Counting tool calls alone cannot answer it.

## Specify an answer schema before implementing the client

For the deployment question, keep the answer contract narrow. An environment choice should resolve to a stable identifier, not an arbitrary string that the server later concatenates into a command. Display names can change; the operation should use the validated target identifier.

Decide how the server treats multiple answers or a corrected answer. If the user changes staging to production before the deployment starts, validate the new target under the current authorization. If deployment already began, present a separate operation rather than relabeling an existing deployment.

Test an answer that refers to a removed environment and an answer associated with another pending release. Both should fail the server's association checks. The client should preserve the protocol's continuation data and the server should validate it according to its implementation contract.

Keep user-visible wording specific enough to review. “Where should release R42 go?” is better than “Choose an option” when several tasks are pending. Include a short explanation of the consequence without exposing infrastructure secrets. The answer should make the next action less ambiguous for the user, the operator and the server.

These details belong in the tool's acceptance cases because a successful protocol handshake alone cannot establish that the chosen environment is the intended business target.


## Write a tool contract people can review

Document the initial arguments, the possible questions, the final action and the expiry rules together. A tool description that only says “deploys releases” does not explain the interaction to an operator reviewing the system.

Provide a plain-language example of each outcome. For success, show the deployment reference. For pending input, show the missing choice. For denial, explain what authorization is needed without suggesting that the model can bypass it.

Keep the implementation's protocol details in its SDK and server tests. The agent-facing description should explain when to call the tool and what a pending result means. Do not force a model to manually manufacture continuation fields.

Multi-round-trip support is most valuable when it preserves a clear division of responsibility: the tool identifies missing information, the client asks the user, the gateway carries the supported exchange and the server validates the final action. That design gives a follow-up question a precise operational meaning.

## Primary source

- [Multi-round-trip requests](https://docs.getbifrost.ai/mcp/multi-round-trip-requests), reviewed 10 December 2026.
- [Connecting to servers](https://docs.getbifrost.ai/mcp/connecting-to-servers).
- [Tool execution](https://docs.getbifrost.ai/mcp/tool-execution).
- [Content logging](https://docs.getbifrost.ai/features/observability/content-logging).
