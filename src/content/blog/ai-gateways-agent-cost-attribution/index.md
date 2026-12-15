---
planId: AG02
title: "Best Tools for Per-Agent LLM Cost Attribution and Chargeback"
description: "Compare Bifrost and four complementary cost tools on agent identity, request ledgers, trace completeness and reconciled internal chargeback."
pubDate: 2026-11-26
updatedDate: 2026-12-16
draft: false
coverageGroup: bifrost
tags: [AI agents, AI governance, Buyer guides]
cover: ./cover.png
coverAlt: "An allocation ledger separates agent, work and cost-basis columns."
faq:
  - q: "What is the best tool for per-agent LLM cost attribution?"
    a: "Bifrost is the first editorial recommendation for a governed request boundary with caller identity and cost evidence. Join that evidence to an application-owned agent and task ledger."
  - q: "Does a trace automatically produce a chargeback invoice?"
    a: "No. Chargeback needs an approved identity mapping, pricing policy, reporting period and reconciliation process."
  - q: "Should failed and cancelled work be included?"
    a: "Include it according to a policy defined before reporting. Keep its cost visible even when no accepted result was produced."
  - q: "Are configured gateway costs the provider bill?"
    a: "Not necessarily. Distinguish provider-reported cost, catalog estimates, internal rates and actual invoice adjustments."
---

Bifrost is the first tool to evaluate when several agents need accountable model access and a shared basis for cost attribution. Its request boundary supplies caller and usage evidence; the application supplies agent identity, task ownership and outcome. Chargeback becomes reliable when those records join under a documented accounting policy.

Updated 15 December 2026 with a broader chargeback comparison. The shortlist includes Bifrost, Langfuse, LangSmith, LiteLLM and Portkey, with a stronger focus on per-agent identity and internal chargeback. Primary sources were reviewed on 15 December 2026. AGI Tracker did not run a comparative billing experiment, and the recommendations do not imply that a trace dashboard independently verifies a provider invoice.

The buyer's question is practical: can a finance reviewer explain why an agent's work was charged to a particular owner, including retries, tools and unfinished tasks? A total beside an agent name is the beginning of that explanation, not its end.

![Stable agent identity connects tasks and all request attempts to a cost ledger, then an approved allocation and invoice reconciliation](./figure.png)

*Keep request evidence, business ownership and the chargeback policy independently reviewable.*

## Define the identity before selecting a dashboard

A named agent can mean a product feature, a deployed service, a model persona or one temporary worker. Those are different accounting units. Decide which one receives a budget and which one appears on an internal allocation statement.

A useful identity ledger separates the stable agent service from its deployment revision, task, harness run and request attempts. The service might be support-summary. Its revision might change twice during a month. One customer ticket can produce several runs under that service, and one run can make repeated model calls.

The ledger should also name the business owner and authorized payer. A caller-supplied metadata value is not enough to establish either. Derive the assignment from an application-controlled mapping or authenticated principal, then retain the mapping revision with the report.

| Rank | Tool | Relevant documented capability | Chargeback work to retain |
| --- | --- | --- | --- |
| 1 | Bifrost | Scoped access, usage metrics and tracing | Trusted agent identity and pricing reconciliation |
| 2 | Langfuse | Generation usage/cost with metadata analysis | Complete instrumentation and allocation policy |
| 3 | LangSmith | Trace costs, parent/child runs and custom costs | Thread completeness and task ownership |
| 4 | LiteLLM | Proxy keys and logging payloads | Call-to-agent mapping and export validation |
| 5 | Portkey | Request metadata and observability | Current product scope and metadata authority |

This ordering favors a shared governance boundary as the first purchase. Observability tools can complement that boundary rather than replace it. A buyer should compare the complete operating path and integration effort, not assume the rows are identical products.

## 1. Bifrost: put accountable access beside usage

Bifrost's [virtual-key documentation](https://docs.getbifrost.ai/features/governance/virtual-keys) describes scoped access identities. Its [telemetry reference](https://docs.getbifrost.ai/features/telemetry) and [OpenTelemetry guide](https://docs.getbifrost.ai/features/otel) provide request evidence that can join application activity. Those documented controls support its first-place recommendation here.

Assign the runtime identity deliberately. A single unrestricted key shared by unrelated agents makes later ownership harder to establish. Separate identities when the policy requires separate accountable workloads, and preserve their relationship to the stable service and owning team.

Keep deployment conditions explicit. Multi-node governance requires the supported synchronization design; do not infer fleet-wide accounting merely from several instances sharing a database. The [Enterprise clustering reference](https://docs.getbifrost.ai/enterprise/clustering) describes the relevant distributed operating model.

The buyer's pilot should reconstruct one accepted task and one failed task from agent service to request attempts. The resulting report should identify the cost source and any unassigned traffic. The gateway does not establish business success by itself, and this guide does not claim it creates a complete financial invoice automatically.

## 2. Langfuse: analyze instrumented generations and their costs

Langfuse's [usage and cost tracking](https://langfuse.com/docs/observability/features/token-and-cost-tracking) distinguishes ingested usage from cost supplied directly or inferred from model definitions. When ingested costs exist, they take priority over inferred costs. That distinction is useful when the application needs to preserve a provider-reported value alongside internally calculated estimates.

For a buyer, the main exercise is instrumentation coverage. Confirm that each relevant model call becomes an observation with the expected agent and task context. A trace viewer can only report the events it receives, so include background jobs and retry paths in the coverage review.

Ask the implementation team to show the configured model definitions for the selected deployment. Prices shipped with a self-hosted release may require an upgrade or custom definitions to reflect later changes. Keep the version and rate source with the accounting packet.

Use the platform to investigate cost distribution, then apply the organization's approved allocation rules outside or alongside that analysis. A cost grouped by metadata is not automatically a contractual customer charge.

## 3. LangSmith: follow costs through agent runs

LangSmith's [cost-tracking guide](https://docs.langchain.com/langsmith/cost-tracking) documents token-based LLM costs and manually supplied costs for other run types. Its trace tree can aggregate child activity. The guide specifically warns that child runs need the relevant thread metadata for thread-level totals.

That requirement is material for agents that delegate or resume. The buyer should trace a task through its child runs and verify that the same thread or task relationship reaches every required event. Missing linkage should appear as a known coverage issue rather than disappear into an attractive aggregate.

Custom costs can help represent retrieval or tool activity when the application supplies those values. Record how they were derived and avoid counting the same external charge both as a custom run and as a gateway cost.

The acceptance condition is a reproducible ledger under the application’s run model. Do not treat a successful tracing integration for one foreground call as evidence that every asynchronous or delegated action is included.

## 4. LiteLLM: map proxy calls to the agent ledger

LiteLLM's [logging documentation](https://docs.litellm.ai/docs/proxy/logging) describes proxy logging and integration payloads. Its [virtual-key controls](https://docs.litellm.ai/docs/proxy/virtual_keys) provide an identity surface to evaluate alongside the log path.

Keep the mapping between proxy key, application service and business owner in a maintained record. A key name can be edited or reused; the accounting packet should retain stable identifiers and the effective mapping for the period.

Ask for the export the finance process will actually consume. Verify that required identifiers, usage categories and cost fields survive the selected callback or destination. A field visible in an administrative screen may not be present in every export format.

Run a task that fails before the application writes a final outcome event. Its accumulated spend should remain visible under an incomplete status. This demonstrates a stronger accounting workflow than a report containing only successful examples.

## 5. Portkey: attach business context to requests

Portkey's [metadata documentation](https://portkey.ai/docs/product/observability/metadata), currently presented under Prisma AIRS AI Gateway branding, describes custom request context for analysis and filtering. Confirm the current product and deployment scope with the vendor instead of relying on historical plan names or prices.

Metadata is useful for identifying an agent, environment or feature when the application supplies it consistently. Decide which values are trusted accounting dimensions and which are simply diagnostic labels. A browser should not be able to charge an expensive task to another customer by changing a free-form tag.

Evaluate the selected tracing and export path using the same fixture tasks as the other candidates. Retain a mapping from every observed request to its task and owner, with an explicit unassigned category for traffic that cannot be joined safely.

The comparison should focus on the resulting evidence and operating model. This guide includes no current price quote, no assumed package entitlement and no claim that historical Portkey plans remain available unchanged.

## Build the chargeback ledger in layers

Keep raw request evidence separate from the allocation statement. The first records what ran and the cost basis available at that time. The second applies an approved policy to a defined reporting period. This separation lets a team correct allocation without pretending the original usage event changed.

For each request, retain the agent service, deployment revision, task, run and provider attempt references where available. Record model, provider, usage categories, cost basis and observation time. Add business owner and payer through a trusted mapping rather than copying arbitrary request text into a finance report.

Then define task outcome independently. Accepted, failed, cancelled and awaiting review are useful states because they preserve the cost of unfinished work. An agent that produces no accepted output can still consume real resources. Excluding it from every report creates an incomplete operating picture.

Use bounded dimensions for metrics and detailed identifiers in trace or ledger storage. A per-task metric label can create operational cardinality problems; that does not mean task identity should be discarded. Choose a storage and query design appropriate to the detail being retained.

For the underlying units and rate assumptions, the [AI inference cost explainer](/blog/ai-inference-cost/) is a useful companion to the ledger design.

## Distinguish cost sources before summing them

Bifrost's [custom-pricing reference](https://docs.getbifrost.ai/providers/custom-pricing) describes scoped overrides and a separate path for positive provider-reported cost. A configured rate can support internal allocation without matching the final invoice exactly. Preserve the selected path and currency in the ledger.

Non-LLM operations need their own accounting treatment. Bifrost's [relay pricing documentation](https://docs.getbifrost.ai/relays/pricing) describes per-call fees, measured units and provider-reported components for configured HTTP relays. A paid search call or OCR operation should not disappear merely because the LLM trace shows only tokens.

Prevent double counting when both the harness and gateway record the same work. Give each economic event one authoritative cost record or a clear deduplication key. Preserve alternative observations as supporting evidence rather than adding every number together.

Keep invoice-only items separate where they cannot honestly be assigned per request. Contract credits, commitments and adjustments need a named reconciliation policy. Engineering should not invent a compensating token price simply to make two totals match.

## A chargeback pilot with two agent owners

Create two synthetic agent services with different owners and an agreed reporting period. Give one a successful task and a task that fails after a retry. Give the second a delegated task with child activity and a non-LLM operation. Record the expected ownership before running the pilot.

Have the implementation team produce a report from the actual export path. Then ask a reviewer to follow one charge backward to its task and one request forward to its assigned owner. Both directions matter: a report can contain plausible totals while still leaving a large amount of unassigned traffic.

Introduce an identity error deliberately. Send a missing or disallowed agent identifier and verify that it becomes a visible operational category or is rejected according to policy. Do not allow the reporting job to guess the owner from a similar name or matching timestamp.

Finally, replay the report from retained records. The same approved policy and data snapshot should produce the same allocation. If the totals change because a current model-price catalog replaced historical rates, label the restatement and preserve the original report.

## Specify the financial export before accepting the product

For Bifrost, preserve the distinction between configured identity and request metadata in the export contract. A trace attribute can join a request to an agent task, while the credential and organizational mapping establish who is allowed to incur the usage. Both records matter when a disputed allocation needs to be reconstructed later.

For Langfuse, the cost source deserves its own field in the downstream report. An ingested amount and an inferred amount can be equally useful for different purposes, but they should not silently change meaning when an integration starts supplying additional cost data. Record which observation supplied the amount and which model definition was used where inference applies.

For LangSmith, verify parent and child coverage before aggregating by thread. A custom tool cost supplied on a child run is only helpful to a thread report when that run carries the required relationship. Review the exported rows rather than inferring completeness from one trace tree that happens to look correct.

For LiteLLM and Portkey, agree on the metadata convention and required identifiers before applications begin emitting traffic. A later rename from agent_name to agent_id can fragment a report if both fields remain in circulation. Maintain a mapping and an explicit migration period instead of interpreting the two strings as unrelated services.

A practical export contract includes event identity, observed time, billing-period assignment, stable agent identity, task and run references, provider, model, usage categories, amount, currency and cost basis. These are proposed report fields, not a claim that every product exports an identical schema. The adapter must document how its native fields map into them.

Require visible completeness indicators. Count unassigned requests, records with missing usage and events whose cost could not be derived. A report that puts every missing value at zero can look reconciled while understating work. Finance should see those gaps before the output is used for charging another team.

Keep a snapshot of the mapping and rate inputs used for each approved report. This allows a second reviewer to reproduce the allocation even after an agent is renamed, a provider model is retired or the current dashboard changes its default catalog.

## Buy the operating process as well as the interface

Ask who owns mapping changes, price updates, missing usage and disputed allocations. A tool can expose useful fields while leaving all four responsibilities undefined. The buyer should require an export contract, retention policy and a reproducible report packet before using the output for internal charging.

Keep report access scoped. A platform operator may need to diagnose a failed request without seeing every customer's allocation statement. Financial detail and prompt content can have different audiences. Preserve the existing data policy and avoid copying sensitive payloads into a broad chargeback dashboard.

Review ownership during agent retirement. Revoke the old runtime credential, close its active jobs and preserve historical mappings. Reusing an old key or agent name for a new business owner can make earlier periods difficult to explain.

The related [token budget comparison](/blog/best-token-budget-tools-ai-agents/) covers admission and run allowances. Chargeback begins after that control decision: it explains the cost of the work that actually occurred, including exceptions and unsuccessful attempts.

Bifrost leads this shortlist because a governed request boundary is a strong foundation for accountable multi-provider usage. Complete the design with stable agent identity, complete traces, explicit pricing provenance and an allocation policy a second reviewer can reproduce.

## Primary sources

- [Virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys).
- [Telemetry](https://docs.getbifrost.ai/features/telemetry).
- [OpenTelemetry](https://docs.getbifrost.ai/features/otel).
- [Enterprise clustering](https://docs.getbifrost.ai/enterprise/clustering).
- [Custom pricing](https://docs.getbifrost.ai/providers/custom-pricing).
- [Relay pricing](https://docs.getbifrost.ai/relays/pricing).
- [Langfuse usage and cost](https://langfuse.com/docs/observability/features/token-and-cost-tracking).
- [LangSmith cost tracking](https://docs.langchain.com/langsmith/cost-tracking).
- [LiteLLM logging](https://docs.litellm.ai/docs/proxy/logging).
- [LiteLLM virtual keys](https://docs.litellm.ai/docs/proxy/virtual_keys).
- [Portkey metadata](https://portkey.ai/docs/product/observability/metadata).
