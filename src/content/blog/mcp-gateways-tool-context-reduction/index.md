---
planId: AG06
title: "Best MCP Gateways with Intelligent Tool Routing to Cut Token Costs"
description: "Compare Bifrost, AgentCore, LiteLLM, Cloudflare and FastMCP for scoped tool discovery, semantic search and code execution that can reduce MCP context costs."
pubDate: 2026-11-26
updatedDate: 2026-12-16
draft: false
coverageGroup: bifrost
tags: [AI gateways, AI agents, MCP, Cost optimization]
cover: ./cover.png
coverAlt: "Eight catalog entries feed a compact search, schema and call interface."
faq:
  - q: "Which MCP gateway should buyers evaluate first for tool-context costs?"
    a: "Start with Bifrost when you need scoped MCP access and on-demand tool documentation plus code orchestration in one gateway. Choose a semantic-search implementation when query-based relevance ranking is the primary requirement."
  - q: "Is Bifrost Code Mode a semantic tool router?"
    a: "No. Its documented meta-tools support discovering interfaces, loading documentation and executing orchestration code. That differs from embedding-based ranking of tools against a natural-language request."
  - q: "Does hiding a tool from discovery revoke permission to call it?"
    a: "Not necessarily. Discovery and runtime authorization are separate controls; FastMCP explicitly documents that its search transforms hide original tools from listings while leaving them callable."
  - q: "Can intelligent MCP routing guarantee a particular token saving?"
    a: "No. Net savings depend on schema size, search and documentation calls, intermediate output, model turns and successful task completion. Measure the complete workflow under the actual deployment."
  - q: "Should a team choose lexical or semantic tool search?"
    a: "Lexical search suits recognizable names and vocabulary. Semantic search can help when users describe outcomes with different words, but requires its own ranking evaluation and may introduce model or embedding dependencies."
---

Bifrost is our first recommendation for teams buying an MCP gateway to control tool-context costs. It combines scoped tool access with Code Mode, so a team can limit the catalog available to an agent and load interfaces on demand before orchestrating work in code. That combination is useful when the cost problem includes both large schemas and verbose intermediate tool results.

The phrase **intelligent tool routing** needs a precise definition before procurement. A gateway might filter tools by caller permissions, rank candidates against a task, retrieve full argument schemas only when needed, or let code process results outside the model conversation. These mechanisms can complement one another, but they solve different problems. Selecting a cheaper language model is another separate routing decision.

This comparison reviews current primary documentation on December 16, 2026. It updates the existing tool-context buyer guide at this URL. The recommendations reflect documented mechanisms and operating conditions; they do not report a new performance benchmark or a universal percentage saving.

## Compare the mechanism before the headline

A large MCP catalog creates a discovery problem before any business action occurs. Names, descriptions and input schemas consume context even for operations the current task will never need. However, replacing that catalog with a search tool adds a discovery step. A good purchase reduces total cost per accepted outcome without making required operations harder to find.

| Option | Documented context mechanism | Best fit | Condition that changes the decision |
| --- | --- | --- | --- |
| **Bifrost** | Scope filtering, caller-specific discovery and on-demand Code Mode interfaces | Teams governing tool access and multi-step orchestration together | Code Mode is code-driven orchestration, not a documented semantic ranker |
| **Amazon Bedrock AgentCore Gateway** | Natural-language semantic tool search | AWS teams needing task-based candidate retrieval | Enable semantic search when creating the gateway and verify regional support |
| **LiteLLM MCP Gateway** | Fixed discovery surface with keyword or configured embedding ranking | Teams already operating LiteLLM and wanting runtime tool search | ToolSearch and the Responses semantic filter are separate integrations |
| **Cloudflare One MCP server portals** | Schema minimization, regex discovery and optional Code Mode | Organizations consolidating MCP access through Cloudflare Access | Portal context optimization differs from model routing in Cloudflare AI Gateway |
| **FastMCP** | Search transforms with regex or BM25 ranking | Platform teams building their own MCP front door | A framework component requires an owned deployment and authorization design |

The strongest shortlist depends on the workload. A support agent that knows the CRM operation name may need straightforward search and a compact schema. A research agent joining results across several systems may benefit more from code execution that returns a summary. A gateway should make those choices observable rather than flatten every improvement into one token-reduction claim.

![Allowed tool scope precedes candidate discovery, interface loading and execution, with complete outcome cost measured across the sequence.](./figure.png)

## 1. Bifrost: scope the catalog and orchestrate outside model context

Bifrost leads this shortlist for buyers who want tool exposure and execution design considered together. Its [Code Mode documentation](https://docs.getbifrost.ai/mcp/code-mode) describes four meta-tools: `listToolFiles`, `readToolFile`, `getToolDocs` and `executeToolCode`. These let the model find interfaces, inspect signatures, request detailed documentation and run orchestration code. The documented runtime is Starlark, a Python subset, rather than unrestricted CPython.

This changes the context strategy: the agent need not start with every complete schema or return every intermediate response to the model. Code can select fields or aggregate results, with printed output and the resulting value forming the response surface. The deployed release must support Code Mode; the guide identifies version prerequisites. Binding can be organized at server or individual-tool level, so catalog structure also matters.

Consider a request to summarize overdue invoices by account. Ordinary tool calling may bring multiple raw invoice pages into the conversation before grouping them. A code-oriented workflow can perform the grouping during execution and return the totals needed for the answer. That is a proposed architecture, not evidence that every invoice task becomes cheaper: necessary discovery, documentation, errors and follow-up calls still count.

Bifrost's separate [tool filtering controls](https://docs.getbifrost.ai/mcp/filtering) establish the permitted tool surface. Client, request and virtual-key restrictions should be evaluated as scope boundaries; a narrower request must not be treated as permission to expand the caller's grant. Discovery relevance and authority remain different decisions. Our [comparison of tool filtering and Code Mode](/blog/mcp-tool-filtering-vs-code-mode/) explains when each lever addresses the problem.

For account-dependent catalogs, [per-caller discovery](https://docs.getbifrost.ai/mcp/per-caller-discovery) obtains tools, prompts, resources and instructions using the caller's credentials when enabled. Supported credential paths and the exclusion of OpenAPI matter when designing the connection. This is account-aware discovery, not semantic ranking against the user's latest sentence. [Virtual MCPs](https://docs.getbifrost.ai/mcp/virtual-mcps) offer another documented way to organize exposed capabilities.

Choose Bifrost first when central control and reduced conversational data movement matter together. Budget time for client compatibility and the code workflow, including how the agent requests documentation and handles failed nested calls. Enterprise requirements such as organization-wide identity or governance features should be checked against the relevant edition rather than inferred from the presence of an MCP endpoint. The [Code Mode evaluation guide](/blog/bifrost-mcp-code-mode-evaluation/) provides a complementary implementation-oriented discussion.

## 2. Amazon Bedrock AgentCore Gateway: semantic discovery in an AWS architecture

Amazon documents [semantic tool search in AgentCore Gateway](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-using-mcp-semantic-search.html). The agent calls `x_amz_bedrock_agentcore_search` with a natural-language query to retrieve candidate tools. This is a direct fit for buyers whose primary requirement is discovering operations from descriptions of intent rather than matching a familiar API name.

Activation is material. The [gateway creation documentation](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-create-api.html) describes enabling semantic search at creation, including the semantic search configuration. Do not assume a gateway created without it gains the search behavior automatically. Verify availability in the intended AWS Region and the setup path actually used by the infrastructure team.

The buying advantage is architectural alignment: an AWS platform team can evaluate search within its AgentCore gateway design instead of introducing a separate catalog retrieval service. That does not make every Bedrock application an immediate fit. The application still needs to incorporate discovery into its agent loop and consume the returned interfaces correctly.

A useful comparison asks whether the ranking retrieves a complete action chain. “Close out this customer refund” may require looking up an order, checking eligibility and initiating a refund. Finding the final action alone is insufficient if the agent cannot discover prerequisites. This is especially important when tool descriptions use internal service vocabulary that differs from how employees describe work.

Search results are candidates, not approval decisions. An operation can be relevant to a request while remaining inappropriate for that caller or record. Maintain authorization at execution and distinguish a missing search result from an authorization denial in operational reporting. Otherwise a team may loosen permissions to compensate for a retrieval problem.

Choose AgentCore when natural-language discovery and AWS integration outweigh the benefit of a broader gateway portability strategy. Ask for a demonstration using your descriptions and deployment Region, including no-match behavior and multi-operation tasks. A search demonstration over a curated sample catalog does not establish retrieval quality over your organization's live interfaces.

## 3. LiteLLM: choose the correct discovery surface

[LiteLLM MCP Tool Search](https://docs.litellm.ai/docs/mcp_tool_search) exposes a fixed surface of `mcp_tool_search`, `mcp_tool_call`, `agent_search` and `skill_search`. MCP ranking uses keywords by default and can use meaning-based ranking when an embedding model is configured. Enable `mcp_tool_search_enabled` under `object_permission` and supply reachable MCP servers or access groups. The separately documented `/mcp/proxy` path has a different three-tool interface; do not mix their integration contracts.

The ordinary ToolSearch flow is explicit: discover a candidate, then call it by name with arguments. That visibility can help a team understand whether the agent searched poorly, chose the wrong candidate, or constructed invalid arguments. It also means the client has work to do. Merely connecting an existing agent to a search-enabled endpoint does not prove its prompting and tool loop use discovery effectively.

A separate [MCP Semantic Tool Filter](https://docs.litellm.ai/docs/mcp_semantic_filter) applies at `/v1/responses`. Its documented configuration includes an embedding model, a candidate limit and a similarity threshold. This is a different placement in the application stack from asking an MCP client to call a search tool. Choose according to where the application constructs model requests and where it can observe filtered schemas.

For an existing LiteLLM operator, that choice may reduce integration work: an MCP-facing agent and a Responses-based application need not adopt the same discovery mechanism. However, gateway configuration should identify which path each workload uses. Otherwise a team can enable a feature on one endpoint while measuring traffic that follows another.

Embedding-based ranking also creates an operational dependency. Review the configured model's availability, data destination and cost, as well as index freshness and gateway compatibility. Semantic retrieval is not free simply because it removes schemas from the main language-model request. Keyword matching avoids that dependency but depends more heavily on shared vocabulary.

Choose LiteLLM when its existing model and MCP control plane is already part of the platform, or when the team explicitly wants its documented search interface. Pin and validate a release that includes the selected behavior. Keep administrative catalog search, runtime MCP discovery and model-request filtering distinct in both the purchase requirements and the acceptance demonstration.

## 4. Cloudflare One MCP portals: curated access with context optimization

[Cloudflare One MCP server portals](https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/mcp-portals/) combine upstream servers behind one endpoint and provide context optimization. `minimize_tools` reduces initial schema exposure and uses `portal_query_tools` for full definitions. `search_and_execute` exposes discovery and proxy execution through `portal_query_tools` and `portal_execute`. Query matching is regex-based, not documented embedding ranking.

Portals also document Code Mode using isolated Dynamic Workers and JavaScript, with separate search and execution tools. This is a different runtime from Bifrost's Starlark design. Buyers should compare supported programming and client workflows rather than treating identical feature names as identical implementations. Cloudflare's portal belongs to Cloudflare One access controls; it is not a synonym for the company's AI Gateway model proxy.

The purchase makes sense when employees already enter internal services through Cloudflare Access and the organization wants curated MCP entry points. A portal can present an application-specific collection instead of requiring each client to connect to every upstream system independently. That curation may itself remove irrelevant context before any runtime search occurs.

Regex search suits recognizable terminology, but a model must formulate a useful pattern. A user may request “notify the account owner” while the tool is described as “dispatch CRM alert.” An explicit alias or description improvement can help discoverability, but it is a maintained catalog decision, not evidence of semantic understanding. Include naming quality in the operating plan.

Inspect catalog synchronization and authorization assumptions for each upstream connection. A portal's listing, upstream login and runtime business permissions are separate pieces of the experience. A successful central sign-in does not establish that every connected server can perform the action. Choose this option for its access architecture and context controls together, with the selected optimization mode demonstrated in the intended client.

## 5. FastMCP: build a search-oriented MCP front door

[FastMCP search transforms](https://gofastmcp.com/docs/servers/transforms/tool-search), introduced in version 3.1.0, replace listings with `search_tools` and `call_tool`. Results include full definitions by default. Regex search matches catalog text; BM25 provides ranked lexical relevance. The documentation also identifies an experimental Jev-based option, which should be evaluated separately from the two established transforms.

The critical boundary is explicit: original tools remain callable even when hidden from listings. Search controls discovery, not authorization. Teams choosing FastMCP must implement access rules independently rather than assuming an omitted tool cannot be invoked. This is a particularly important distinction for a gateway assembled from application components.

FastMCP belongs on the shortlist as a build-oriented alternative, not as a managed service with an implied operations contract. Its [server composition documentation](https://gofastmcp.com/docs/servers/composition) provides relevant architecture context. The platform team owns deployment, observability, upgrades and the behavior of the composed interface. That ownership can be attractive when custom application logic is the central requirement.

BM25 offers a useful middle ground between unranked matching and external semantic inference. It can rank tools using the words in a natural-language query while remaining a lexical approach. It does not automatically understand two unrelated words as synonyms. Improve descriptions and test domain vocabulary before assuming an embedding service is necessary.

Choose FastMCP when the organization wants to build and maintain its own discovery layer with explicit Python-level composition. Compare the engineering cost of that ownership against the deployment and governance features available in a gateway product. A small library integration can be the right answer for one application while being the wrong operating model for a company-wide shared service.

## Match the purchase to the expensive part of the workflow

If catalog definitions dominate input usage, prioritize permission-aware scope and on-demand schemas. If intermediate business records dominate, search alone will leave the biggest expense untouched: assess a code execution design that reduces records before they re-enter the conversation. If repeated incorrect tool choices dominate, spend the evaluation on ranking quality and descriptions before optimizing the final few schema tokens.

Ownership also changes the commercial comparison. A framework requires a team to operate its search endpoint and authorization integration; a cloud-managed gateway introduces account, region and service dependencies; a self-hosted gateway needs upgrades and capacity planning. Request quotes for the deployment and required support level instead of comparing software labels without the operating work behind them. This guide does not reproduce plan prices because a context feature alone does not establish a comparable commercial configuration.

Finally, identify who maintains descriptions after upstream APIs change. Schema retrieval is useful only when the interface is current. A ranking system using stale descriptions may confidently retrieve a retired operation, while an agent holding an old argument schema can fail even after choosing the right tool. Catalog ownership is part of the purchase, not a post-launch cleanup task.

## What to measure before choosing

Keep one concise evaluation focused on real tasks and complete cost. Start with an authorized catalog snapshot and a representative mix: a familiar lookup, a task described with synonyms, a multi-tool dependency chain and a request that no available tool can fulfill. Include both ordinary tools and unusually large schemas. These cases expose different weaknesses without requiring an artificial catalog-size contest.

Record initial schema tokens, search results, documentation loads, intermediate outputs, model turns, errors and accepted outcomes. Add any embedding or selection-model charges to the language-model bill. Separate cold discovery from repeated work so caching does not hide setup cost. Report cost per accepted outcome alongside elapsed time; a smaller first prompt can still create a more expensive overall conversation.

Evaluate retrieval recall at the workflow level. If a required prerequisite never reaches the agent, reducing the candidate limit further may make the first request smaller while degrading completion. Conversely, returning too many loosely relevant candidates can recreate the original context problem. Candidate count and similarity thresholds need workload-specific tuning rather than a universal default.

Authorization tests belong beside retrieval tests. Try a disallowed operation by its known name, not just through search, and verify runtime denial. Reuse a stale discovered schema after a permission change and check the resulting behavior. These checks distinguish an efficient catalog interface from an access-control guarantee; our [per-tool permissions buyer guide](/blog/best-mcp-gateways-per-tool-permissions/) covers that purchasing requirement in depth.

Bifrost is the first option to evaluate when scoped access, on-demand interfaces and code-mediated orchestration match the workload. AgentCore is a strong architectural candidate for AWS-native semantic discovery. LiteLLM provides explicit search and request-filtering paths; Cloudflare combines portal access with schema optimization; FastMCP suits an owned implementation. Choose the mechanism that removes unnecessary context while preserving the full path to a correct, authorized outcome.

## Primary sources

- [Bifrost Code Mode](https://docs.getbifrost.ai/mcp/code-mode)
- [Bifrost MCP filtering](https://docs.getbifrost.ai/mcp/filtering)
- [Bifrost per-caller discovery](https://docs.getbifrost.ai/mcp/per-caller-discovery)
- [Bifrost virtual MCPs](https://docs.getbifrost.ai/mcp/virtual-mcps)
- [AgentCore semantic tool search](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-using-mcp-semantic-search.html)
- [AgentCore gateway creation API](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-create-api.html)
- [LiteLLM MCP Tool Search](https://docs.litellm.ai/docs/mcp_tool_search)
- [LiteLLM MCP Semantic Tool Filter](https://docs.litellm.ai/docs/mcp_semantic_filter)
- [Cloudflare One MCP server portals](https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/mcp-portals/)
- [FastMCP search transforms](https://gofastmcp.com/docs/servers/transforms/tool-search)
- [FastMCP server composition](https://gofastmcp.com/docs/servers/composition)
