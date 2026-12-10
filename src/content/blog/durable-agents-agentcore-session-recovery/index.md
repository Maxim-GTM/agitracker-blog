---
title: "Durable AI agents: what survives when an AgentCore session ends?"
description: "Use the Diagrid AgentCore preview to separate temporary compute, durable progress, side-effect reconciliation and Bifrost request controls."
pubDate: 2026-12-10
draft: false
coverageGroup: general-ai
tags: ["AI agents", "AWS", "Architecture"]
cover: ./cover.png
coverAlt: "A durable task ledger restores an agent worker that reconciles an external business effect."
faq:
  - q: "Does an AI gateway make a workflow durable?"
    a: "No. A gateway controls configured requests; workflow progress and recovery need their own durable execution design."
  - q: "Is every AgentCore deployment limited to eight hours?"
    a: "No. Current AWS documentation distinguishes microVM sessions from Instances and documents different lifetimes and persistence options."
  - q: "Does a signed execution history prove the answer is correct?"
    a: "No. Integrity evidence can help establish that a recorded history was not changed; correctness still needs business validation."
  - q: "Is this a verified Bifrost\u2013Diagrid integration tutorial?"
    a: "No. It is an architecture and recovery-test guide. Validate the chosen framework and model adapter before composing the layers."
---

A durable agent should continue the same business task after losing compute, without silently turning a partially completed operation into a second operation. The question is bigger than keeping a conversation alive: which decisions, results and external effects can the next worker recover?

Diagrid's [5 December preview announcement](https://www.diagrid.io/blog/diagrid-amazon-bedrock-agentcore-runtime) describes durable execution for agents hosted on Amazon Bedrock AgentCore Runtime. Its runner records model and tool steps and reuses completed results during recovery. The announcement also describes signed execution histories. Those are vendor-described capabilities of a preview, not new measurements by AGI Tracker.

This guide uses the release to design a recovery plan. Bifrost has a complementary role at configured model and tool request boundaries. It does not replace the workflow ledger, and this article does not assert a verified native integration between Bifrost and Diagrid.

![A temporary agent worker writes progress to a durable ledger and reaches external systems through controlled requests](./figure.png)

*Recovery needs stored progress and a way to reconcile the business effect of an interrupted request.*

## Check the actual AgentCore compute model first

Avoid treating every AgentCore runtime as identical. AWS's current [Runtime overview](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html) distinguishes isolated microVM sessions from Instances, describes different supported lifetimes and documents persistent filesystem options. An eight-hour microVM discussion does not describe every current deployment.

For an existing application, record the compute type, lifecycle configuration and enabled persistence features. Then list the state the application actually uses. Persisted files are helpful when the workload stores useful state in files; they do not automatically provide an application-level record of which external action completed.

Consider an event-planning agent that obtains quotes and places three bookings. A directory containing downloaded brochures is useful reference material. A durable record of the booking identifiers is operational state. The recovery procedure needs both where appropriate, and should not confuse one for the other.

## Four kinds of state to inventory

| State | Example | Recovery requirement |
| --- | --- | --- |
| Working memory | Current in-process plan | Reconstruct or reload before proceeding |
| Durable task progress | Completed quote lookup and accepted result | Reuse the accepted step instead of guessing |
| External business effect | Venue booking accepted by supplier | Reconcile using a business identifier |
| Request evidence | Provider attempt, status and timing | Link attempts to the same workflow step |

Start by assigning an owner to each row. The workflow system can own progress. The supplier system owns the authoritative booking. An observability system owns request records. The application owns the decision that those records describe a successfully completed business step.

The inventory should include human approvals. A resumed worker should know what was approved, by whom and under which task version. An approval for a £500 venue is not transferable to a revised £2,000 booking simply because the run identifier stayed the same.

## Draw the interruption boundary

For every operation with an external effect, ask what happens if the process disappears immediately before or after the remote system accepts it. This is the point where an apparently straightforward retry can become a duplicate action.

Suppose a supplier accepts the venue reservation, but the agent process stops before recording the response. The next worker sees an incomplete step. Repeating the call without reconciliation may create a second reservation. A durable engine can preserve completed results, but the application still needs a strategy for the gap between a remote effect and a locally recorded acknowledgement.

Use an operation identifier that the external system can recognize where its API supports that mechanism. Otherwise provide a lookup and reconciliation procedure based on a stable business reference. Do not invent an idempotency guarantee for a supplier that has not documented one.

For a read-only quote lookup, rerunning may be acceptable, but it can return a different price. Decide whether the workflow needs the originally observed quote or the latest quote. Recovery semantics are part of the business contract, not just a transport setting.

## Place the layers deliberately

The proposed stack has four layers: an agent framework deciding the next step, a durable execution system recording progress, a request control layer governing permitted calls and external systems producing results or effects. There may be other components, but these responsibilities should remain visible.

Bifrost's [MCP gateway](https://docs.getbifrost.ai/mcp/overview) can provide governed access to configured tools. Its [retry and fallback documentation](https://docs.getbifrost.ai/features/retries-and-fallbacks) describes request-level recovery mechanisms. Keep those controls separate from a workflow's decision to repeat an entire business step.

If the workflow engine, agent framework and gateway all retry, the combined behavior deserves an explicit budget. A single logical step should have an overall deadline and a known maximum number of attempts. Review which errors are eligible for retry at each layer.

AGI Tracker's [fallback testing guide](/blog/test-model-fallback-agent-workflows/) examines model-switching behavior. The recovery exercise here asks a different question: can a worker reconstruct accepted progress after losing its runtime?

## Prepare a recovery ledger

For the event-planning example, define a task record with an event identifier, a budget revision and the current approval state. Give each booking step a stable operation identifier. Record the external booking reference and enough response data to reconcile later.

Avoid storing only a natural-language summary such as “venue handled.” A human or resumed worker needs to distinguish a quote from a hold, a hold from a confirmed booking and a confirmed booking from a paid invoice. Represent those states explicitly.

Attach the workflow step identifier to request evidence where the chosen integration permits it. This makes it possible to explain why several provider attempts belong to one decision. It also prevents a dashboard counting retries from becoming an accidental report of how many bookings were made.

Retention matters. If the supplier can raise a dispute after three months but the application deletes its recovery record after a week, the operational design is incomplete. Set retention based on the workflow and data policy rather than the default convenience of a log sink.

## Run an interruption exercise

Use a sandbox booking service and synthetic customer details. First complete the workflow without interruption and record its expected external state. Then rerun distinct scenarios that stop the worker at carefully chosen points.

Stop before a quote request, after a quote result is recorded, while a human approval is pending, and after the supplier accepts a booking but before the application records completion. These are proposed test cases; this article does not claim to have executed them.

For each case, inspect the resumed run and the supplier's records. Success means the intended event plan exists once, accepted evidence remains available and pending approvals have the correct scope. A green process exit is insufficient if two venue reservations were created.

Introduce a changed configuration in one scenario. For example, retire the originally selected model or revoke a tool permission before recovery. Decide whether the run should halt for review, use an approved replacement or continue only read-only work. Recovery should obey current authorization without erasing the historical evidence that explains earlier decisions.

## Distinguish integrity from correctness

The Diagrid announcement describes attested histories that can reveal modification of recorded execution. That is useful evidence about the record. It does not establish that a chosen caterer meets dietary requirements or that the agent interpreted the event date correctly.

Keep business validation in the workflow. Check the accepted quote against the budget revision and validate dates, quantities and customer approval before confirming a booking. A perfectly preserved mistake is still a mistake.

Similarly, request logs show transport events and configured metadata. They should help investigators follow the path from a task to an attempt, but they do not independently prove that the final business state matches the user's intent.

For a related separation of protocol responsibilities, see the [A2A and MCP comparison](/blog/a2a-vs-mcp/). Task coordination, tool access and execution durability can cooperate without becoming interchangeable features.

## Review the cost of recovery

The purpose of a recovery ledger is to preserve meaningful progress, not to maximize stored data. Retain what the next worker needs to continue correctly and what the organization needs to audit the result. Avoid capturing sensitive payloads simply because a logging option exists.

Estimate the operational cost of storing results, running workers and reconciling uncertain operations. Compare that with the cost of duplicate work or manual repair for the actual workflow. A read-only research task and a purchasing agent have different consequences when restarted.

Also define an abandonment path. A task may remain unfinished because its user withdrew approval or a supplier is unavailable. The system should support a clear terminal state and any necessary compensation, rather than retrying indefinitely in the name of durability.

## Reconcile a half-finished booking with an operator

A useful recovery runbook begins with a business question: does the supplier already hold the reservation? It should tell the operator which identifier to search, which system is authoritative and which evidence is sufficient to mark the workflow step complete. “Retry the agent” is not a reconciliation procedure.

In the sandbox exercise, deliberately create an uncertain acknowledgement. Record the proposed booking request and interrupt the worker after the supplier accepts it. Have a second engineer resolve the state using the runbook. The engineer should be able to recover the supplier reference without guessing from a chat summary.

If no reliable lookup exists, route the operation to a person rather than silently issuing another purchase. The runbook should define who can choose a compensating action and how that decision returns to the workflow ledger. A cancellation or refund is itself a business action requiring evidence.

## Preserve the right evidence at each destination

Bifrost's [content logging reference](https://docs.getbifrost.ai/features/observability/content-logging) distinguishes request metadata from request and response content. It also explains that destinations have their own controls. Turning content off for the log store should not be assumed to describe every connector or captured header.

For the event-planning workflow, retain enough non-sensitive identifiers to connect a request attempt with its task step and external reservation. Decide separately whether storing the full supplier response is necessary. A durable result store and an observability export may have different access policies and retention periods.

Test the runbook with content logging disabled where that is the intended production policy. If recovery depends on reading a payload that will not exist, redesign the durable step record before launch. Request logging should help explain attempts; essential business recovery data should have an explicit home.

Also review the operator's permissions. The engineer who can inspect a workflow should not automatically receive authority to place a new booking. Separate investigation from consequential action, and record the latter through the normal approval path.

This exercise often reveals the most important durability requirement: recovery must be understandable to a person who did not author the original agent. If only the original developer knows which log line means “probably booked,” the workflow has not yet established a reliable operational contract.

Make that finding actionable by adding the missing identifier, state transition or supplier lookup to the next implementation iteration. Durability improves when uncertain states become explicit states with documented owners.

## Choose the next action after a restored step

A resumed workflow needs a policy for stale results. A quote obtained yesterday may still exist in the durable record, but its validity window may have ended. Preserve the original evidence, then decide whether the next step must refresh it before making a commitment.

For the event planner, attach the supplier's expiry to the accepted quote. On recovery, compare that expiry with the intended booking time. If the quote expired, obtain a new quote and repeat any approval required by the changed price. Do not overwrite the old result as though it never existed; it explains why the earlier plan was reasonable.

Apply the same reasoning to tool schema changes. A stored result may use a field that the next step no longer understands. Pin a compatible deployment for active runs or provide an explicit migration procedure. Quietly substituting a new parser can turn a clean recovery into a different business decision.

The runbook should say who can approve such a change and how the workflow records it. This is particularly important during a preview rollout, where component interfaces may evolve. A narrow first production workflow with explicit stale-result rules is easier to operate than a general promise that every agent can resume anywhere.


## A release gate for durable agents

Before production, require a small set of evidence: the state inventory, the interruption test results, the duplicate-effect policy, the current permission behavior and the recovery runbook. Make one engineer other than the author follow the runbook from an interrupted sandbox task.

Publish the compute type and relevant lifecycle settings alongside that evidence. Keep the preview status and integration versions in the deployment record. That makes later failures easier to interpret when a runtime or framework changes.

A durable agent is ready when the team can explain how accepted progress survives and how uncertain effects are reconciled. Bifrost can support controlled request execution within that design; the durable execution layer and the business system provide the other evidence needed to finish the task safely.

## Primary sources

- [Diagrid AgentCore preview announcement](https://www.diagrid.io/blog/diagrid-amazon-bedrock-agentcore-runtime), 5 December 2026.
- [AgentCore Runtime overview](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agents-tools-runtime.html).
- [MCP gateway overview](https://docs.getbifrost.ai/mcp/overview).
- [Retries and fallbacks](https://docs.getbifrost.ai/features/retries-and-fallbacks).
- [Content logging](https://docs.getbifrost.ai/features/observability/content-logging).
