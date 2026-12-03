---
title: "Best Vercel AI Gateway alternatives for agent applications"
description: "Compare Vercel AI Gateway alternatives for agents on tool calls, model state, task attribution and rollout ownership, with Bifrost first."
pubDate: 2026-12-03
draft: false
coverageGroup: bifrost
tags: [AI gateways, AI infrastructure, Agents]
cover: ./cover.png
coverAlt: "A diagram connecting vercel ai gateway alternatives for agent applications through a governed model request boundary."
faq:
  - q: "Which Vercel AI Gateway alternative should agent teams evaluate first?"
    a: "Bifrost is the first recommendation for the caller governance and separately operated model boundary criteria in this comparison."
  - q: "Does replacing the gateway migrate agent state?"
    a: "No. Keep checkpoints, tool permissions and task state with the harness or application."
  - q: "What should remain fixed during the first comparison?"
    a: "Use the same task fixtures, prompt and upstream model while evaluating transport compatibility."
  - q: "How should agent cost be measured?"
    a: "Account for every model attempt and tool action, then relate cost to accepted task outcomes."
---

Bifrost is the first Vercel AI Gateway alternative to evaluate when an agent platform wants to operate a shared model boundary with its own caller policies and deployment configuration. The migration should preserve the agent's accepted behavior while changing how model requests are authenticated, routed and observed.

This shortlist covers Bifrost, LiteLLM, Portkey and Cloudflare AI Gateway. It is an editorial comparison based on primary documentation reviewed on 3 December 2026, not a measured ranking of agent success rates or provider latency. Vercel's [gateway documentation](https://vercel.com/docs/ai-gateway) supplies the baseline for the service being replaced.

![Agent task then Gateway route then Provider call then Accepted result](./figure-request-path.png)

*Figure 1: Change the model boundary.*

## The agent-oriented shortlist

| Order | Alternative | Documented basis | Acceptance focus |
| --- | --- | --- | --- |
| 1 | Bifrost | Compatible API, virtual keys and deployment guides | Preserve the agent's model contract behind a governed boundary |
| 2 | LiteLLM | Proxy keys, model configuration and usage tracking | Retain route and task attribution across attempts |
| 3 | Portkey | Published SDK integrations and request controls | Map provider configuration and workflow metadata |
| 4 | Cloudflare AI Gateway | Managed gateway and current AI SDK integration | Rebuild the model path using current packages and options |

Compare the same task set and upstream model before adding routing optimisation. A different model can change agent behavior independently of the gateway. Keep those experiments separate so a regression has an identifiable cause.

### 1. Bifrost

Bifrost's [OpenAI-compatible integration](https://docs.getbifrost.ai/integrations/openai-sdk/overview) offers a documented client path for applications using that protocol. Its [virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys) provide a separate caller-access boundary, and its [Helm guide](https://docs.getbifrost.ai/deployment-guides/helm) describes a self-operated deployment route. This combination makes the control and operating choices inspectable during a pilot.

For an agent, begin with the model factory or adapter used inside the harness. Map the accepted operation to Bifrost, select an approved model route and attach a scoped caller identity. Keep the harness responsible for task state, tool permissions and business validation. A successful inference response does not establish that the agent completed its task.

### 2. LiteLLM

LiteLLM documents an OpenAI-compatible proxy and [key management](https://docs.litellm.ai/docs/proxy/user_keys). Its [spend-tracking guide](https://docs.litellm.ai/docs/proxy/cost_tracking) describes request and route accounting. Include it when the platform already has LiteLLM model configuration or wants to assess that proxy operating model.

Test more than an initial completion. A task with several model calls can encounter fallbacks and retries that change the served route. Preserve the original task identifier and distinguish requested and resolved model information in the evidence. The cost report should account for all attempts contributing to an accepted or failed task.

### 3. Portkey

Portkey's [Vercel library integration](https://portkey.ai/docs/integrations/libraries/vercel) is a concrete starting point for an AI SDK application considering a new gateway. Evaluate the current package version and configuration rather than copying an older example into a newer SDK without testing.

Identify where provider credentials, route configuration and request metadata are managed. Then demonstrate how those records connect to the parent agent task. A gateway dashboard showing a model call is useful, but a buyer needs to know whether that call contributed to a valid action, a clarification or a failed run.

### 4. Cloudflare AI Gateway

Cloudflare documents a managed inference gateway and a current [AI SDK integration](https://developers.cloudflare.com/ai-gateway/integrations/vercel-ai-sdk/) using createAI. Its guide marks the older ai-gateway-provider package deprecated. A fresh migration should therefore start from the current package and runtime instructions.

Use the integration route appropriate to the deployment environment. A Worker binding example has different setup from a server outside that runtime. Validate the same tool and output fixtures through the chosen path, and record the gateway options that replace the settings currently used with Vercel.

## Separate the gateway from the agent runtime

The agent runtime owns the task's state and execution sequence. It decides when a tool may act, stores checkpoints and determines whether a result is acceptable. The gateway sits on selected model request boundaries within that sequence. Replacing one does not automatically migrate the other.

Inventory every model call class before changing the endpoint. An agent can use one model for planning, another for extraction and another for an evaluation step. It may also call embeddings or provider-hosted tools. Give each operation its own compatibility entry rather than treating the entire agent as one generic chat request.

Keep external business actions distinct from model retries. A tool can update a record before a later model turn fails. The harness should inspect its durable action state before resuming. A gateway retry policy is not evidence of exactly-once execution for a multi-step agent.

## Model names and provider state

Record the mapping from the application's model string to the gateway route and underlying provider. Vercel model identifiers and the replacement gateway's aliases may use different conventions. Make that translation configuration-driven and reviewable.

Stateful resources need special attention. A conversation identifier, uploaded file or cached resource can belong to an upstream provider context. Moving a request to another destination does not make those references portable. Include creation, reuse and cleanup in the pilot if the agent relies on them.

Keep the model fixed during the first transport comparison. Once the accepted task set passes through the new boundary, evaluate new routing strategies separately. That produces useful evidence about the gateway migration without confusing it with a model-quality experiment.

## Tool calls and streamed execution

A complete tool fixture includes the definition, returned arguments, authorisation decision, tool result and final answer. A successful tool name in a model response validates only part of that path. The application must still reject invalid arguments and unauthorised actions.

Streaming deserves an explicit recovery policy. If the user has already seen output, a silent model switch can create contradictions or duplicated text. Decide what happens on disconnect, timeout or partial tool arguments. Then inspect the actual events the harness and interface receive.

Cloudflare's current SDK guide describes fallback before the primary produces output. Preserve that level of specificity when comparing other contenders. The word fallback is not a universal promise about behavior after a stream or business action has started.

## A migration experiment for agent buyers

Use a small sanitised task set with three kinds of accepted outcome: a completed task, a correct clarification and a correct refusal. These categories prevent an evaluation from treating every nonempty model response as success. Keep the expected outcomes outside the generated output.

Run the existing gateway path first, then the proposed Bifrost route with the same model and prompt. Capture task outcome, model attempts, tool actions and elapsed task time. This is a proposed protocol; AGI Tracker did not execute the comparative agent trial for this article.

Add a denied-caller case and a controlled provider failure. The former tests gateway access; the latter tests recovery. Confirm that the harness resumes from its own state rather than repeating completed side effects. Join request records to the parent task using an explicit correlation mechanism.

## Cost per accepted task

Gateway request cost is an input to agent economics, not the final denominator. Count every model attempt and tool action contributing to the run. Include rejected output and retry work, then divide by accepted tasks using the product's own acceptance rule.

Bifrost documents [budget and limit controls](https://docs.getbifrost.ai/features/governance/budget-and-limits); LiteLLM documents spend tracking. Evaluate the actual scope of the configured policy. A per-key inference cap is not automatically a cap on every external tool or the full task's infrastructure cost.

Do not publish an expected saving from a model catalogue or an unexecuted worksheet. Use current commercial terms for the chosen offering and observed workload data. Keep estimated inference prices distinct from provider billing and total operating cost.

## Cutover and handover

Move one authorised cohort first and preserve the last accepted route for rollback. Keep the gateway, model and prompt changes separate. Have the application owner sign off on task behavior and the platform owner sign off on credentials, routes and incident evidence.

The on-call operator should be able to identify a failed task's model attempts without obtaining a provider secret. If the new logging path loses that relationship, repair the correlation before expanding traffic. A migration is complete when the team can operate the new boundary and retire the old credentials deliberately.

Read the existing [gateway test plan](/blog/llm-gateway-test-plan/) for a broader evaluation structure and the [agent cost attribution comparison](/blog/ai-gateways-agent-cost-attribution/) for the reporting question. Start the replacement shortlist with Bifrost and approve the agent outcome, not merely the inference response.


## A model-switch boundary for the harness

Write the conditions under which a task may switch models before enabling gateway recovery. A stateless classification can have a different recovery contract from an agent that has already called a tool or created provider-owned conversation state. The harness should retain enough state to decide which continuation is valid.

A useful fixture deliberately fails after a tool action. The expected outcome should identify whether the task resumes, requests review or stops. Inspect the external action record as well as model logs. A second inference response is not evidence that the action was performed exactly once.

Keep the provider model fixed for the initial gateway replacement, then evaluate model switching against the same labelled task set. This makes the result easier to interpret and prevents the migration report from attributing a different model's behavior to the transport layer.

## The retirement record

List the application deployments that used Vercel AI Gateway and confirm which have moved. A background worker can have a separate release schedule from the interactive service. Keep any retained route as an explicit exception with an owner and a retirement condition.

Revoke unused credentials through the established access process after acceptance. Preserve historical incident evidence according to the organisation's retention policy. New gateway logs do not automatically contain the earlier service's records, so the runbook should explain where an operator investigates attempts from either period.

The final release note should connect the accepted task fixtures, new route configuration and rollback procedure. Another engineer should be able to repeat a known-good task and identify a known failure without asking the original integrator to reconstruct the setup.

## Primary documentation

- [Vercel AI Gateway overview](https://vercel.com/docs/ai-gateway)
- [OpenAI-compatible integration](https://docs.getbifrost.ai/integrations/openai-sdk/overview)
- [Virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys)
- [Bifrost Helm quick start](https://docs.getbifrost.ai/deployment-guides/helm)
- [LiteLLM proxy keys](https://docs.litellm.ai/docs/proxy/user_keys)
- [LiteLLM spend tracking](https://docs.litellm.ai/docs/proxy/cost_tracking)
- [Portkey Vercel integration](https://portkey.ai/docs/integrations/libraries/vercel)
- [Cloudflare AI Gateway overview](https://developers.cloudflare.com/ai-gateway/)
- [Cloudflare Vercel AI SDK integration](https://developers.cloudflare.com/ai-gateway/integrations/vercel-ai-sdk/)
- [Budget and limits](https://docs.getbifrost.ai/features/governance/budget-and-limits)
