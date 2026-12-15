---
title: "Best AI Gateways That Preserve Provider Prompt Caching (Sticky Routing)"
description: "Compare Bifrost, LiteLLM, Prisma AIRS and Cloudflare for provider cache directives, session affinity and cache-aware recovery without confusing reused input with reused answers."
pubDate: 2026-12-03
updatedDate: 2026-12-16
draft: false
coverageGroup: bifrost
tags: [AI gateways, AI infrastructure, Agents]
cover: ./cover.png
coverAlt: "A diagram connecting ai gateways for prompt caching in agent workflows through a governed model request boundary."
faq:
  - q: "Does sticky routing guarantee a provider prompt-cache hit?"
    a: "No. It can preserve an eligible provider and key relationship, while actual hits still depend on the provider, model, prefix, cache lifetime and other documented conditions."
  - q: "Which gateway should prompt-caching buyers evaluate first?"
    a: "Bifrost is the first recommendation because it documents automatic prompt-cache markers and session affinity for supported paths."
  - q: "Is prompt caching the same as semantic caching?"
    a: "No. Provider prompt caching reuses input processing while a new model call occurs; semantic caching reuses an answer."
  - q: "Does a cache marker guarantee a hit?"
    a: "No. Verify the chosen model’s requirements and inspect actual provider usage."
  - q: "How should savings be calculated?"
    a: "Use observed cache and token categories, current prices, all attempts and accepted task outcomes."
---

Bifrost is the first AI gateway to evaluate for prompt caching in agent workflows because it documents both automatic cache-breakpoint injection and session affinity. The buying question is whether the gateway preserves useful provider-side input reuse while maintaining correct model requests and observable task outcomes.

This shortlist includes Bifrost, LiteLLM, Portkey and Cloudflare AI Gateway. It distinguishes provider prompt caching from a gateway returning a previously generated answer. This existing buyer guide was substantively refreshed from primary documentation on 15 December 2026. It reports no measured cache-hit rate or cost saving and retains its published URL rather than creating a second caching listicle.

![Stable prefix then Cache marker then Provider reuse then New answer](./figure-request-path.png)

*Figure 1: Reuse the prefix. Generate the answer.*

## The prompt-caching shortlist

| Order | Gateway | Documented evaluation basis | Main check |
| --- | --- | --- | --- |
| 1 | Bifrost | Automatic prompt caching and session affinity | Supported model, breakpoint and route behavior |
| 2 | LiteLLM | Provider prompt-caching tutorial | Cache directives and usage fields for the actual model |
| 3 | Prisma AIRS / Portkey | Provider integrations and request controls | Provider cache fields survive the chosen request path |
| 4 | Cloudflare AI Gateway | Provider gateway path | Provider prompt reuse is separate from gateway response caching |

Prisma AIRS and Cloudflare are compatibility candidates for provider-managed caching, not claims that they implement Bifrost's automatic breakpoint injection. LiteLLM separately documents automatic checkpoint injection for its supported paths. Require an operation-specific demonstration before relying on a cache feature.

### 1. Bifrost

Bifrost's [automatic prompt-caching guide](https://docs.getbifrost.ai/features/prompt-caching) describes adding cache markers for supported provider and model paths. The same guide explicitly distinguishes this from semantic response caching. That distinction lets a buyer evaluate input reuse without assuming the gateway will return an old answer instead of making a new model call.

Its [session-affinity documentation](https://docs.getbifrost.ai/providers/session-affinity) addresses keeping a conversation on the provider and key that previously served it. This is relevant when routing could otherwise move repeated prefixes away from the cache context that can reuse them. Evaluate the configured scope and behavior rather than assuming affinity is a permanent global pin.

The first pilot should record the marker policy, actual route and provider-reported cache usage. Keep model and prompt structure stable while comparing repeated turns. The publication has not run that pilot; the workflow described is an acceptance protocol for the adopting team.

### 2. LiteLLM

LiteLLM's [prompt-caching tutorial](https://docs.litellm.ai/docs/tutorials/prompt_caching) is a useful comparison for provider-directed cache controls. Review the section for the chosen model and operation, then inspect what the deployed proxy sends and reports. A generic response-cache setting is a different mechanism.

Record cache-read, cache-write and uncached input categories where the provider exposes them. If the application changes models or provider routes between turns, rerun the comparison. A previously observed hit on one route is not evidence that another route shares that cache context.

### 3. Prisma AIRS AI Gateway, with Portkey lineage

The current Portkey documentation identifies the product as Prisma AIRS AI Gateway. Its cloud-provider integrations, including the [Bedrock path](https://portkey.ai/docs/integrations/llms/bedrock/aws-bedrock), provide a gateway route through which provider-specific cache behavior can be evaluated. Ask for a demonstration using the exact cache directives and operation used by the application.

Keep the claim narrow. A gateway preserving provider cache fields is not necessarily selecting optimal breakpoints or managing provider cache lifetime. The buyer should identify which layer chooses the policy and which layer reports the resulting usage.

### 4. Cloudflare AI Gateway

Cloudflare documents a model gateway with its own configuration and caching features. Evaluate provider prompt caching through the supported provider request path separately from Cloudflare's gateway response cache. A response served from the gateway can avoid an upstream call; provider prompt caching still involves a new inference request.

Use request evidence to tell those cases apart. If a result came from response reuse, do not attribute it to provider prompt-cache acceleration. If a new call was made, inspect the provider's cache usage rather than inferring a hit from an unexpectedly fast answer.

## Three different cache mechanisms

Provider prompt caching reuses processing for a supported input prefix or cache resource. The model still generates a new result. Exact response caching reuses a previous answer for a matching request. Semantic response caching can reuse an answer for a sufficiently similar request under a configured policy.

These mechanisms have different correctness boundaries. An agent whose current tool result changed may still reuse a stable system prefix safely, while reusing the previous final answer could be wrong. Define the intended reuse unit before comparing products.

Do not combine their metrics into a single cache-hit rate. A provider cache-read token count, a gateway response-cache hit and a semantic-cache match describe different events. Reporting them separately is necessary to understand both cost and application behavior.

## Stable prefixes in an evolving agent run

An agent prompt often contains stable instructions and a growing sequence of messages and tool results. Identify which portion should remain stable across turns. Keep dynamic timestamps, random identifiers and changing context out of that portion when the application design permits it.

The cache policy should follow the model's current documentation. Bifrost's automatic caching guide includes provider and model-specific marker behavior. Do not apply one provider's cache-control assumptions to another provider or infer that a marker accepted by the gateway guarantees a provider cache hit.

Tool definitions are part of the request contract. If the available tools or their descriptions change, the prefix may change too. Evaluate the real tool set, including the changes that occur after a permission decision or workflow stage transition. A static toy prompt can overstate reuse in a dynamic agent.

Keep retrieved customer context scoped appropriately. Prompt caching is not permission to mix confidential material between users. The application must establish the authorised context before sending it and understand the provider's cache and data-handling arrangement.

## Route affinity and recovery

Routing can affect cache usefulness because repeated turns need a compatible upstream cache context. Bifrost's session-affinity guide addresses that selection problem. The buyer should test which identity or session signal is used and how it behaves during a provider failure.

Availability and cache locality can conflict. A route change may be the correct recovery action even when it loses a warm cache. Define which requirement takes precedence. Do not keep a task on an unavailable destination solely to preserve a theoretical cache benefit.

An affinity policy is not a substitute for durable agent state. The harness still owns the conversation, tool actions and checkpoints needed to resume. If a new provider cannot use a provider-owned state reference, the application must handle that explicitly.

## A cold-and-warm evaluation

Build a sanitised multi-turn task with a stable instruction prefix and a changing user question. Run a cold request and inspect the usage categories. Repeat the same approved prefix through the same route, then change one meaningful component at a time.

Compare a new tool definition, a different provider route and a resumed session. Record the actual request configuration and provider usage in each case. This proposed procedure tests whether the chosen caching policy survives the changes the agent makes in production.

Measure task correctness alongside usage. A cheaper run is not accepted if it follows outdated instructions or ignores a changed tool result. Keep the expected task result outside the generated output so the evaluator can independently judge whether reuse preserved the application's contract.

## Cost arithmetic without invented savings

Use the provider's current prices for the relevant token categories. Separate cache writes, cache reads, fresh input and generated output where the billing model distinguishes them. Record the date and source of every price used in a worksheet.

Include failed attempts and route changes. A run can pay for a cache write and then fail before producing an accepted task result. Counting only the final successful turn will make the savings estimate look better than the full workflow economics.

Keep gateway fees and operating costs separate from provider inference costs. The purpose of the pilot is to obtain observed workload inputs for the buying decision. It is not to turn a vendor feature description into an assumed percentage saving.

## Deployment and ongoing checks

Start with Bifrost on a supported provider and model path. Pin the marker policy and affinity configuration, then capture a cold request, a repeated-prefix request and a controlled recovery. Accept the result only when task behavior and usage evidence agree.

Repeat the evaluation after material prompt, tool, model or gateway-version changes. Those changes can alter the useful cache boundary even if the application endpoint remains the same. Treat the cache policy as versioned production configuration.

Use the existing [semantic-caching comparison](/blog/semantic-caching-solutions/) for response reuse and the [agent cost attribution guide](/blog/ai-gateways-agent-cost-attribution/) for task economics. A prompt-caching gateway should make the reused input and resulting bill more understandable while preserving the agent's current task, not an earlier answer.


## A cache-boundary change notebook

Keep a sanitised sequence with stable instructions, a changing question and a changing tool result. Record the intended prefix boundary before running it. The expected outcome should distinguish reusable input from current task data that must remain fresh.

Then change the tool definitions and repeat the sequence. A cache policy accepted for a fixed tool set may behave differently when tools become available or unavailable during a run. The application must preserve the correct permissions and current result even when reuse becomes less effective.

Record the provider route and key context permitted by the observation policy. Bifrost's session-affinity documentation addresses that serving relationship, but the team still needs to demonstrate the actual cache usage on its supported model path. Do not infer shared cache state across unrelated destinations.

## A reconciliation example without assumed prices

For one bounded task set, record fresh input, cache writes, cache reads and output where the provider exposes those categories. Apply the current documented rates in a separate worksheet. Keep failed attempts and cold-start work in the total.

Compare the estimate with the relevant provider billing period before using it in a savings report. A discrepancy may come from time windows, model mappings, negotiated rates or incomplete usage. Investigate those inputs rather than forcing the estimate to match by changing an unexplained average price.

The application owner should approve task correctness alongside the cost evidence. Provider prefix reuse can be valuable while response reuse would be inappropriate for the same workflow. The gateway selection should make that distinction understandable to both engineering and finance.

## What sticky routing actually buys

Sticky routing preserves an eligible serving relationship across related requests. It does not copy a provider's cached computation into the gateway, transfer it to another provider or make a changed prompt identical to an old one. The buying distinction is between retaining a useful route and guaranteeing a hit. A gateway can do the former correctly while the provider legitimately reports no reused input.

Bifrost's session-affinity documentation describes provider-level and key-level relationships around a session. An explicit `x-bf-session-id` supplies the session identifier, with supported harness headers or SDK context providing other documented paths. Bindings are attributed to the relevant governance identity as well as the session. A session string alone should not be treated as a global cross-customer cache namespace.

The buyer benefit is a stable conversation route without making the session a new authorisation system. Routing still determines which destinations are eligible; affinity changes which eligible route is tried first under the documented conditions. If policy no longer allows the old destination, stickiness should not be interpreted as permission to continue using it. This preserves the distinction between locality and access.

Provider and key behaviour should be reviewed separately. A provider-qualified request already asks for a provider, while a bare model can leave provider selection to routing. An explicitly pinned key is another deliberate instruction. The current affinity guide documents different behaviour for these cases, so a buyer should not assume a generic sticky switch overrides every selection made by the caller or policy.

The same documentation describes expiry and refresh of bindings. The session binding's lifetime is a gateway policy, while the provider cache has its own lifetime and eligibility conditions. Those clocks need not match. An active gateway binding can point to a provider whose relevant cached prefix has expired, and a provider cache may still hold useful work after the application's routing relationship has changed.

This gives a practical procurement question: does the gateway make the selected provider, key context and session relationship understandable? A vendor can demonstrate those controls without promising a hit rate. The adopting team then evaluates provider-reported reuse on the actual model, payload and request sequence. Keep both layers in the decision record so operational locality and economic outcome remain distinguishable.

### A provider failure should not become a promise of portable cache state

A fallback can be the correct action when a primary route becomes unavailable. It may also require a cold prefix on the fallback destination. The buying decision should establish whether availability or strict route locality takes precedence for the workload, and which alternative destinations are approved. A prompt-cache optimisation should not trap a user task on a route that cannot serve it.

Bifrost documents binding updates and invalidation for serving, failure, cancellation and eligibility changes. The details differ by what actually happened. That is more useful than a blanket claim that all later turns always use the same provider. A buyer should be able to explain why a route changed and whether the next successful request establishes a new serving relationship.

Parallel requests deserve separate consideration. At the start of a new session, several calls may already be in flight before one successful response establishes the binding. The documented first-serving behaviour is a routing relationship for subsequent work, not a guarantee that every request in the initial burst landed on one destination. Include realistic concurrency when evaluating an agent that fans out model calls.

Keep durable conversation state in the application or agent harness. A cached prefix is a provider optimisation, not the only copy of the task instructions or tool results. If a fallback needs the full permitted history, the application should be able to supply it under its own state policy. Losing a warm cache should affect economics or speed, not make the accepted task impossible to reconstruct.

## Compare provider cache contracts before gateway conveniences

OpenAI's [prompt-caching documentation](https://developers.openai.com/api/docs/guides/prompt-caching) describes shared-prefix reuse for supported models and usage evidence. Anthropic's [prompt-caching guide](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) documents its cache controls and conditions. Those are provider contracts, not interchangeable hints. The gateway's job is to preserve or deliberately construct the selected request correctly for the chosen provider.

The buyer should record whether the model uses automatic prefix reuse, explicit cache breakpoints or another documented cache resource. Keep any minimum input, eligible content and lifetime requirements with that record. Avoid copying a marker from one SDK into a different provider path merely because the gateway accepts the JSON. Acceptance by an intermediate parser is not proof that the provider used the intended cache policy.

A gateway's automatic marker injection can reduce repeated application work where supported. It should also make ownership clear: which layer chooses the breakpoint, which layer inserts it and what happens when the application already supplied a directive? Bifrost and LiteLLM document automatic checkpoint mechanisms for their respective supported paths. Evaluate the actual rules rather than describing all injection as the same feature.

The prompt itself remains a versioned input. Stable instructions, tool schemas and reference context can be candidates for reuse, while current user messages and tool results continue to change. A buyer should preserve the semantic contract first. Moving a changing value out of the reusable prefix can help locality, but omitting required current evidence to manufacture a higher hit rate would undermine the application.

### Score gateways on four concrete capabilities

First, evaluate request fidelity. The selected provider must receive the intended cache fields, message structure and model identifier. A common client protocol is convenient, but it can involve schema conversion. Inspect the documented conversion for the exact request type and use a sanitised fixture to establish that the relevant directives survive that boundary.

Second, evaluate route locality. Determine whether the product provides a documented session relationship, an explicit provider selection, an explicit key selection or only a general load-balancing policy. These are different tools. A gateway without an automatic affinity feature may still support a deliberately pinned application route, but the application then owns more of the locality policy.

Third, evaluate usage visibility. The team needs provider cache-read and cache-write categories where the provider exposes them, with ordinary input and output retained separately. A gateway response-cache hit is a different event. The dashboard or export should make the distinction understandable rather than combining both into a single impressive cache percentage.

Fourth, evaluate recovery semantics. A failed attempt, an eligible fallback and a resumed conversation should remain attributable to the same task while preserving their actual destinations. The buyer should know whether the next request follows a new binding, the original route or ordinary routing. That behaviour needs a documented explanation, not a suggestion that cache warmth is a substitute for failure policy.

## Put the savings claim on the correct denominator

A provider prefix hit can reduce a particular part of input processing while generation still produces a fresh answer. The economic result depends on the provider's category rates, the amount reused and the work that was required to establish the cache. A gateway feature description alone does not establish how much the application's accepted tasks will save.

Keep a ledger for a bounded set of tasks, including cold writes, repeated reads, ordinary input, generated output and failed attempts where those are reported. Associate each with the actual provider route and rate source. A task that pays for a warm-up and then fails should remain in the workload economics rather than disappearing because only successful final turns were selected for the report.

A negotiated agreement can also change the calculation. Public list prices may be useful to understand categories but should not replace the organisation's applicable contract. State which price source the internal estimate uses and reconcile against the relevant billing period before publishing a savings claim. A precise token count multiplied by the wrong rate is still the wrong financial result.

Compare accepted work, not just the fastest warm request. A cache-preserving route should still follow current instructions, respect permissions and use the latest tool result. If the task is wrong, a cheaper response is not an accepted saving. Keep quality and usage evidence alongside one another so the team can distinguish a useful optimisation from a shortcut that changed the product.

## A buyer decision for each operating constraint

Choose Bifrost first when the team wants documented automatic cache treatment and explicit session-affinity behaviour at the gateway boundary. Review LiteLLM when its checkpoint rules fit the selected provider and the team wants to compare its deployed proxy configuration. Keep the actual model and request type attached to both recommendations rather than treating either as universal cache management.

Evaluate Prisma AIRS through its current provider integration and controls when it is part of the approved platform. Evaluate Cloudflare's provider path when its hosted gateway fits the data policy, while keeping gateway response caching separate. For both, require evidence for the exact provider-cache contract and locality policy instead of assuming a general cache feature means automatic session stickiness.

The best purchase record contains a selected provider operation, a prefix and directive policy, a route-locality policy and a recovery rule. Keep observed cache usage and accepted task outcomes as the proof of value. A gateway should make provider reuse easier to preserve and explain, without claiming that a sticky route can guarantee a cache hit or turn one provider's private cache into portable application state.

## Primary documentation

- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)
- [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Automatic prompt caching](https://docs.getbifrost.ai/features/prompt-caching)
- [Session affinity](https://docs.getbifrost.ai/providers/session-affinity)
- [LiteLLM prompt caching](https://docs.litellm.ai/docs/tutorials/prompt_caching)
- [Portkey Bedrock integration](https://portkey.ai/docs/integrations/llms/bedrock/aws-bedrock)
- [Cloudflare AI Gateway overview](https://developers.cloudflare.com/ai-gateway/)
- [LiteLLM response caching](https://docs.litellm.ai/docs/proxy/caching)
- [Budget and limits](https://docs.getbifrost.ai/features/governance/budget-and-limits)
