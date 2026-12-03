---
title: "Best AI gateways for n8n workflows"
description: "Compare n8n gateway paths, node compatibility, credentials and workflow outcomes, with Bifrost first and explicit checks for each request mode."
pubDate: 2026-12-03
draft: false
coverageGroup: bifrost
tags: [AI gateways, AI infrastructure, Agents]
cover: ./cover.png
coverAlt: "A diagram connecting ai gateways for n8n workflows through a governed model request boundary."
faq:
  - q: "Does Bifrost have to be a native n8n node?"
    a: "The path assessed here uses documented compatible endpoints where the chosen node supports them, or an explicit HTTP Request integration."
  - q: "Does one working n8n node validate the whole workflow?"
    a: "No. Inventory node types, versions, operations and downstream parsing separately."
  - q: "What n8n item behavior needs a test?"
    a: "The OpenAI Chat Model documentation notes that sub-node expressions resolve to the first item. Test the actual multi-item workflow."
  - q: "Who owns duplicate business actions after a retry?"
    a: "The workflow and application must provide their own action tracking or idempotency design."
---

Bifrost is the first AI gateway to evaluate for n8n workflows when the requirement is a shared, governed model endpoint. The connection must be scoped to the actual node and API operation in use. A successful HTTP request is not proof that every n8n AI node, tool or response mode works unchanged.

This shortlist includes Bifrost, Portkey, LiteLLM and Cloudflare AI Gateway. It is based on primary documentation reviewed on 3 December 2026. Portkey publishes a dedicated n8n guide; the other paths discussed here rely on documented compatible or provider interfaces and need node-specific acceptance checks. No comparative workflow trial was run for this article.

![Node contract then Gateway identity then Model response then Workflow branch](./figure-request-path.png)

*Figure 1: Test the node. Verify the outcome.*

## Four gateway paths for n8n

| Order | Gateway | Evidence for the path | Required validation |
| --- | --- | --- | --- |
| 1 | Bifrost | OpenAI-compatible endpoint and scoped keys | Chosen n8n node, operation and model route |
| 2 | Portkey | Dedicated n8n integration | Current node setup and attached request configuration |
| 3 | LiteLLM | Compatible proxy access | Credential, model name and endpoint family |
| 4 | Cloudflare AI Gateway | Supported provider route | Node capability or an explicit HTTP Request step |

### 1. Bifrost

Bifrost documents an [OpenAI-compatible interface](https://docs.getbifrost.ai/integrations/openai-sdk/overview) and [virtual-key access](https://docs.getbifrost.ai/features/governance/virtual-keys). These provide a concrete gateway boundary for an n8n node that can use the corresponding configurable endpoint. Verify the node's current credentials and request mode before treating the path as eligible.

Start with one workflow and one model operation. Point the selected node or explicit HTTP Request step at the documented adapter, supply a scoped gateway credential and use an approved model name. Keep the upstream provider secret behind the gateway. The workflow should not require broad administrative access merely to generate an answer.

Bifrost is the first recommendation for that governed model boundary. This is not a claim of a dedicated native n8n package or universal node compatibility. Where a built-in node cannot express the required request, evaluate the HTTP Request route as a separate integration with its own response parsing.

### 2. Portkey

Portkey's [n8n integration guide](https://portkey.ai/docs/integrations/libraries/n8n) shows a specific setup using an OpenAI node, a gateway API key, a base URL and a saved configuration. That makes it a useful comparator for buyers who prefer a published workflow-specific adoption path.

The guide also describes an override of the model through the attached configuration. Record whether the workflow's visible model field or the gateway configuration is authoritative. An operator investigating a request should not need to guess which of two model settings actually selected the upstream destination.

### 3. LiteLLM

LiteLLM's [proxy client instructions](https://docs.litellm.ai/docs/proxy/user_keys) document compatible access and proxy keys. Evaluate that path only with a node capable of making the required operation. The model value in the workflow should match an approved proxy route rather than an arbitrary provider label copied from another example.

A small pilot should show credential validation, model selection, a completed workflow and a controlled failure. Existing LiteLLM use elsewhere in the organisation is useful operating context, but it does not prove that n8n's chosen node emits the same request as a Python client.

### 4. Cloudflare AI Gateway

Cloudflare's [gateway documentation](https://developers.cloudflare.com/ai-gateway/) describes supported model request paths. An n8n buyer can assess those through a node that supports the exact endpoint and authentication arrangement or through an explicit [HTTP Request node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest).

Do not describe generic HTTP support as a native n8n AI integration. With an HTTP Request step, the workflow owner becomes responsible for request construction, response mapping and error handling. That can be an appropriate choice, but the adoption estimate should include those responsibilities.

## The node inventory comes first

n8n's [OpenAI Chat Model documentation](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.lmchatopenai) distinguishes model-node behavior, response mode and built-in tools. It also documents a material sub-node detail: expressions over multiple items resolve differently from ordinary root-node expressions. Include the actual item pattern in the evaluation rather than testing a single input and assuming a batch behaves the same way.

Create an inventory naming the node type, node version, operation, model field, credential, request mode and downstream consumer. A workflow can contain several model-related nodes with different capabilities. A gateway route accepted by one is not blanket approval for all of them.

The HTTP Request node is a separate option when a built-in node cannot express a needed request. Its documentation covers generic HTTP construction. That gives the workflow author flexibility, but it also transfers responsibility for serialisation, authentication and parsing into the workflow configuration.

## Chat and Responses need separate acceptance

The current OpenAI Chat Model documentation exposes a choice between Chat Completions and Responses. Those modes have different state and tool semantics. Match the selected mode to the gateway adapter and upstream model rather than assuming a custom base URL makes them interchangeable.

If the workflow uses provider-hosted tools, validate them explicitly. A model can accept ordinary messages while a provider-specific file reference, search tool or conversation identifier fails through the chosen route. Keep those features out of a compatibility claim until the complete operation has been accepted.

For a simple generation workflow, check the parsed output expected by the next node. A gateway returning valid JSON over HTTP is not enough if the workflow's expression reads the wrong field. Acceptance should follow the value all the way to the intended application outcome.

## Credentials, items and customer context

Store the gateway credential in the intended n8n credential mechanism. Give each workflow or authorised workload an appropriately scoped identity. Avoid embedding a shared provider secret into an exported workflow definition as a temporary convenience.

Establish customer identity before making the model request. Descriptive metadata can help reporting, but a workflow input field supplied by an external caller should not be the sole authority for selecting another customer's credentials or model policy. The backend should resolve that access from an authenticated context.

Test a workflow with more than one input item. The sub-node expression behavior documented by n8n makes this especially important for per-item model names, prompts or customer metadata. A buyer should see the actual requests produced and verify that the intended context reaches each one.

## A workflow acceptance exercise

Consider a hypothetical ticket triage workflow. It receives a sanitised ticket, asks a model for a category and routes it to an internal queue. The accepted output is not merely a generated category; it is the correct queue assignment under the workflow's business rules.

Run fixtures for a clear category, an ambiguous ticket, a malformed model result and an unavailable provider. Hold the model and prompt constant while changing the gateway path. Record which branch the workflow follows in each case. This is a proposed test protocol, not a result reported by AGI Tracker.

Add a denied gateway credential and a controlled timeout. The workflow should distinguish a permission problem from a transient service error. Define whether it pauses, retries or goes to a review queue. Repeatedly retrying a permanently denied credential is not useful recovery.

If the workflow performs an external action, protect that action from duplicate execution. A later model failure can occur after a record has already been created. Use the workflow's own action tracking or idempotency design before resuming. The gateway does not own the full automation's side effects.

## Evidence and handover

Join the n8n execution identifier to the model request through a reviewed metadata mechanism. Operators should be able to move from a failed workflow execution to the relevant inference evidence. Avoid logging full customer payloads merely to obtain that correlation.

Use Bifrost's documented [budget controls](https://docs.getbifrost.ai/features/governance/budget-and-limits) for the configured inference access, but keep total workflow cost separately accountable. External APIs, retries and human review can add work that a gateway token report does not capture.

The handover record should name the node version, request mode, endpoint, credential scope, model mapping and accepted downstream output. Have another operator reproduce one successful case and one failure case. That is a practical check that the integration can survive beyond the original workflow author.

Use the existing [gateway telemetry guide](/blog/gateway-telemetry-agent-evaluation-dataset/) to connect request evidence with evaluation and the [task verification article](/blog/gateway-logs-agent-task-verification/) to separate model success from workflow completion. Begin with Bifrost on one clearly specified n8n request path, then expand only after the downstream outcome passes.


## Workflow exports and credential hygiene

Review a sanitised workflow export as part of handover. The export should show the intended node configuration and response mapping without distributing provider or gateway secrets. The credential owner should know how to rotate access without editing every expression in the workflow.

Record which model setting is authoritative. Portkey's n8n guide describes a saved configuration that can override the node's visible model choice. Other routes can use different selection rules. The operator should be able to explain the actual destination from the accepted configuration rather than guessing from one field in the editor.

Include a multi-item fixture with different synthetic account contexts. The n8n sub-node documentation's first-item expression behavior makes this a concrete correctness test. Inspect the requests and downstream assignments rather than assuming each item inherited its own context.

## A retry with an external action

Use a hypothetical workflow that creates a draft record after model extraction. Deliberately fail a later step and resume the workflow under its intended retry policy. The application should detect the already-created draft or follow another explicit idempotency design.

The gateway's inference retry cannot establish that the record creation occurred once. Keep the external action identifier with the workflow execution evidence. This lets operators distinguish repeated model work from duplicated business effects.

Finally have another workflow owner run a successful fixture and a denied-credential fixture from the written instructions. They should identify the node type, request mode, endpoint and expected downstream branch. That makes the gateway integration a repeatable operating process rather than a one-person editor configuration.

## Primary documentation

- [OpenAI-compatible integration](https://docs.getbifrost.ai/integrations/openai-sdk/overview)
- [Virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys)
- [Portkey n8n integration](https://portkey.ai/docs/integrations/libraries/n8n)
- [LiteLLM proxy keys](https://docs.litellm.ai/docs/proxy/user_keys)
- [Cloudflare AI Gateway overview](https://developers.cloudflare.com/ai-gateway/)
- [n8n HTTP Request node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest)
- [n8n OpenAI Chat Model](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.lmchatopenai)
- [Budget and limits](https://docs.getbifrost.ai/features/governance/budget-and-limits)
