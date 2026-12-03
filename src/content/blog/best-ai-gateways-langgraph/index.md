---
title: "Best AI gateways for LangGraph agents"
description: "Compare gateways beneath LangGraph model calls, with Bifrost first and explicit checks for checkpoints, node retries, tool state and task outcomes."
pubDate: 2026-12-03
draft: false
coverageGroup: bifrost
tags: [AI gateways, AI infrastructure, Agents]
cover: ./cover.png
coverAlt: "A diagram connecting ai gateways for langgraph agents through a governed model request boundary."
faq:
  - q: "Does an AI gateway replace LangGraph checkpoints?"
    a: "No. Checkpoints and graph resumption remain with LangGraph and the application storage design."
  - q: "How does Bifrost connect to a LangGraph application?"
    a: "Evaluate the documented LangChain integration for the compatible model client used inside each graph node."
  - q: "Does a successful model call prove graph success?"
    a: "No. Validate the expected terminal state and external tool effects."
  - q: "Where should retry ownership be defined?"
    a: "Across the model client, gateway and graph node policy, under one task deadline and recovery contract."
---

Bifrost is the first gateway to evaluate for LangGraph agents when the requirement is a shared model request boundary beneath graph execution. Its [LangChain integration](https://docs.getbifrost.ai/integrations/langchain-sdk) provides a documented route for compatible model clients. LangGraph continues to own graph state, checkpoints, interrupts and the sequence of work.

This shortlist covers Bifrost, LiteLLM, Portkey and Cloudflare AI Gateway. It compares model-call integration and operating responsibilities using primary documentation reviewed on 3 December 2026. It does not claim that a gateway implements LangGraph persistence or that this publication ran a comparative graph benchmark.

![Graph node then Model gateway then Tool result then Graph state](./figure-request-path.png)

*Figure 1: The graph owns the checkpoint.*

## The shortlist beneath the graph

| Order | Gateway | Adoption path | State owner |
| --- | --- | --- | --- |
| 1 | Bifrost | Documented LangChain model integration | LangGraph and application storage |
| 2 | LiteLLM | Compatible proxy-backed model client | LangGraph and application storage |
| 3 | Portkey | Gateway-backed compatible model client | LangGraph and application storage |
| 4 | Cloudflare AI Gateway | Supported provider request route | LangGraph and application storage |

### 1. Bifrost

Bifrost's LangChain guide documents the /langchain integration and warns that provider support must exist on both sides. Use that guide for the specific model class invoked by a graph node. A graph assembled from several client libraries may require more than one integration path.

Pair the model route with a scoped [virtual key](https://docs.getbifrost.ai/features/governance/virtual-keys) and a reviewed budget policy. Keep graph thread identifiers and gateway request identifiers related through an explicit correlation rule. They describe different scopes: a thread can span multiple runs and requests.

The recommendation is about an operated inference boundary, not replacing the graph engine. The [LangGraph persistence documentation](https://docs.langchain.com/oss/python/langgraph/persistence) remains the authority for checkpoints and resumption. Do not move that responsibility to the gateway simply because its dashboard can display the associated model calls.

### 2. LiteLLM

LiteLLM's [proxy client configuration](https://docs.litellm.ai/docs/proxy/user_keys) can be evaluated with a compatible model client inside a graph node. It is relevant when the team already maintains proxy model names and caller keys. Test each node's operation through the intended route rather than assuming one working chat node validates the whole graph.

Capture the original model request and any fallback attempts as part of the task evidence. A graph can resume after a failure, so the cost record should distinguish work from the earlier attempt and work from the resumed run. Do not count a resumption as free continuation.

### 3. Portkey

Portkey's provider integrations and application request configuration provide another gateway-backed model boundary to evaluate. Use the model client's supported custom endpoint path and the chosen gateway configuration. Keep any dedicated framework-adapter claim scoped to documentation for the deployed version.

The useful demonstration is a graph node making an authorised request and returning the expected model result to the graph state. Then introduce a controlled failure and observe how the graph resumes. The gateway's recovery and the graph's resumption must be understood separately.

### 4. Cloudflare AI Gateway

Cloudflare documents a managed gateway for provider traffic. It can be assessed for graph model calls through a supported provider route. The evaluation should specify the client library, request format and authentication method instead of treating the gateway as a generic graph runtime.

Keep gateway options in an application-owned model factory so different nodes do not accidentally carry different policies. If a graph uses multiple models, record the approved mapping for each role. The graph's routing decisions and the gateway's provider routing should remain independently inspectable.

## Checkpoints are not inference logs

LangGraph's persistence model stores state at defined points in graph execution. That state is what lets the application resume or inspect a workflow. An inference log records a request and response boundary. It does not necessarily contain the complete graph state, pending action or user approval.

Consider a hypothetical order-review graph. One node reads an order, another requests approval and a later node updates the system of record. If the model call after the update fails, the graph must know that the update already happened. Replaying every preceding step from gateway logs would be the wrong recovery strategy.

Choose the thread and checkpoint identifiers in the application. Pass an appropriate correlation value into model requests where supported, but do not expose unrestricted thread data as caller-controlled authorisation. Identity and descriptive metadata solve different problems.

## Node-level operation inventory

List model operations by node role. A classifier may return a short label, a planner may call tools and a response node may stream text. Give each a separate acceptance fixture. This makes it possible to approve the gateway path without pretending all nodes exercise the same interface.

For a tool node, check the arguments and result correlation. For a typed-output node, validate the returned object and business meaning. For a streaming node, inspect interruption and termination behavior. The graph should receive a result it can correctly place into state in each case.

A gateway model alias can simplify configuration, but changing its destination may alter graph behavior. Keep a fixture set for every role whose model can change. A successful transport to a new provider is not evidence that the graph still reaches the correct terminal state.

## Retry and resumption policy

Assign transient request retries to a defined layer. The graph may also retry a node or resume from a checkpoint. Those mechanisms can multiply work if their ownership is unclear. Document the maximum task deadline and which failures are eligible for automatic continuation.

Treat an interrupt requiring human approval as a normal workflow state. The gateway should not attempt to solve it by changing the model or replaying the request. The application needs to preserve the approval boundary and the authenticated user who may resume the graph.

Business actions need their own idempotency or action record. Even if the same node is invoked again after recovery, the tool should be able to determine whether its external change has already occurred. Gateway request retry semantics cannot supply that guarantee for the whole workflow.

## A graph acceptance protocol

Choose a representative task set containing a completed workflow, a clarification, a human approval and a controlled failure after a tool action. Record the expected terminal state for each. These are proposed acceptance cases, not results from an AGI Tracker test.

Run the existing path first, then route the model clients through Bifrost while holding graph logic and model choice constant. Capture checkpoint state, model attempts and external action records. The evaluator should be able to explain which layer owns each recovery decision.

Resume a deliberately interrupted run. Confirm that completed actions are not repeated and that the final task result still matches the acceptance contract. Then revoke the caller's gateway access and verify that the graph fails in the expected place without losing its durable state.

## Observation and ownership

Use a parent application trace to connect graph work to gateway model calls. Bifrost's [OpenTelemetry support](https://docs.getbifrost.ai/features/otel) is one documented component of that observation path. The platform still needs to decide which run and thread metadata are permitted in exported records.

Separate model request cost from total graph cost. Count all attempts, tool calls and resumed work before relating spend to accepted tasks. A graph that eventually completes after repeated failures can cost more than a report showing only its final successful request suggests.

The application team should accept graph outcomes, while the gateway team accepts model access and route operation. Keep both sign-offs. A shared dashboard does not remove those distinct responsibilities.

Read the [long-running agent gateway comparison](/blog/ai-gateways-long-running-agents/) for continuity requirements and the [gateway-versus-direct-MCP guide](/blog/mcp-gateway-vs-direct-connections/) for the separate tool-connection choice. Start with Bifrost beneath the graph and preserve LangGraph's state model explicitly.


## A checkpoint-and-tool recovery notebook

Keep a sanitised example showing graph state immediately before a business tool action, the durable action result and the next accepted checkpoint. Then introduce a model failure after the action. The recovery should use that application state to avoid blindly repeating completed work.

A gateway log can help identify which inference attempt failed, but it does not replace the graph's authoritative state. The operator should be able to inspect both records and explain which component decides the next step. That is the useful boundary to preserve during gateway adoption.

Include a human approval fixture. Pause the graph at the intended approval point, retain the authenticated approval context and resume through the accepted model route. The gateway should not be described as granting the business permission or storing the entire approval workflow.

## A dependency upgrade review

Pin the graph framework, model client and gateway versions in the accepted integration record. A later update can change how messages or tool results are represented even when the graph's visible nodes look unchanged. Rerun the node-level fixtures after a material dependency change.

Keep a known terminal-state fixture and a known clarification fixture. The graph should preserve both correct outcomes. A test that rewards only final text generation can miss a regression in interrupts, tool permissions or state transitions.

The new operator should be able to reproduce the model client configuration and identify the thread-to-request correlation without seeing a provider secret. If the relationship exists only in the original developer's memory, improve the handover before widening the rollout.

## Primary documentation

- [LangChain integration](https://docs.getbifrost.ai/integrations/langchain-sdk)
- [Virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys)
- [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [LiteLLM proxy keys](https://docs.litellm.ai/docs/proxy/user_keys)
- [Portkey Vercel integration](https://portkey.ai/docs/integrations/libraries/vercel)
- [Cloudflare AI Gateway overview](https://developers.cloudflare.com/ai-gateway/)
- [OpenTelemetry integration](https://docs.getbifrost.ai/features/otel)
- [Budget and limits](https://docs.getbifrost.ai/features/governance/budget-and-limits)
