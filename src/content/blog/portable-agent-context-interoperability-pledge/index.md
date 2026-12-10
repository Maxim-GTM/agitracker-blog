---
title: "Portable agent context: what the new interoperability pledge changes"
description: "The December context pledge makes reusable instructions and artifacts a practical priority. Here is how to design a portable context layer with Bifrost."
pubDate: 2026-12-10
draft: false
coverageGroup: general-ai
tags: ["AI agents", "AI standards", "Explainers"]
cover: ./cover.png
coverAlt: "Three panels show a versioned context pack, agent host A and agent host B."
faq:
  - q: "Does the pledge make every agent memory portable?"
    a: "No. The letter explicitly leaves room for conversation histories, personalization, memories and internal states to remain private."
  - q: "Is Bifrost a universal context migration service?"
    a: "No. Its role in this architecture is governed model and MCP tool access; exporting and interpreting context remains an application responsibility."
  - q: "What should a team move first?"
    a: "Start with a small, versioned instruction pack and one shared knowledge source, then verify behavior in two agent hosts."
  - q: "Does a shared context pack give every agent the same permissions?"
    a: "No. Each agent and user still needs authorized access to the underlying resources and tools."
---

Agent portability becomes useful when a team can change its assistant without rebuilding the information that makes the assistant productive. The immediate opportunity is a reusable collection of instructions, approved knowledge and task artifacts, with a clear owner and a known version. A common model endpoint alone cannot provide that collection.

The [Interoperable Context letter](https://interoperable-context.org/letter), updated on 7 December 2026, names OpenAI, Notion, Microsoft and NVIDIA as collaborators. It advocates sharing context through common formats and protocols, including knowledge bases, instructions, skills and generated artifacts. It also allows conversation history, memories, personalization and internal state to remain private. This is a commitment to develop and adopt standards, rather than evidence that all agent products already exchange every kind of context.

This guide proposes a practical migration exercise. Bifrost supplies a governed model and tool access boundary in that design; the context repository supplies the reusable information. AGI Tracker has not run a cross-host interoperability benchmark for this article.

![Versioned context pack flows to two agent hosts, which reach approved tools through a separate access boundary](./figure.png)

*Keep the context package, agent interpretation and runtime access policy independently reviewable.*

## What can be portable today?

A useful starting point is a support agent that explains a software product. The organization wants to try a second agent host without copying instructions into another administrative panel and then forgetting which copy is current. The migration should preserve the product vocabulary, escalation rules and source references. It should also preserve the fact that a read-only support assistant cannot issue a refund.

Treat the proposed context pack as a product with a small contract. Give it a version, a responsible editor, a list of intended consumers and a procedure for changing it. These are design recommendations, independent of any particular interoperability implementation.

| Context item | Proposed portable representation | Verification question |
| --- | --- | --- |
| Product terms | Maintained glossary with stable identifiers | Do both hosts use the approved names? |
| Working instructions | Versioned instruction document | Does each host load the intended version? |
| Reference knowledge | Source IDs, access paths and freshness metadata | Can the caller retrieve the same authorized evidence? |
| Completed work | Artifact plus inputs and acceptance criteria | Can another agent continue from the artifact? |
| Credentials | Reference to an approved authentication flow | Has authorization been re-established for this caller? |
| Private conversation state | Explicit export only where supported and authorized | Is transfer actually available and intended? |

An artifact needs enough context to be interpreted. A spreadsheet titled “Final plan” is less portable than one accompanied by its time period, assumptions, unresolved questions and source list. A new agent should not have to infer which of three versions the team approved.

## Separate shared information from granted authority

Suppose the support context pack says that enterprise customers can request a credit. That sentence explains a policy; it is not permission to execute the credit. The destination agent must still receive the correct identity and authorized tool scope.

This distinction matters during a host change. A copied instruction file can survive intact while a tool credential is missing, belongs to a different user or grants broader access than intended. Make authorization a separate migration checklist item. Never embed a live token into a context pack to make a demonstration appear seamless.

Bifrost's [MCP gateway documentation](https://docs.getbifrost.ai/mcp/overview) describes shared tool connectivity and scoped discovery through virtual keys. In the proposed design, two agent hosts can reach an approved tool boundary while using the same versioned reference material. This does not mean either host receives the other's hidden reasoning, private memories or proprietary instructions.

For background on the protocol layers, see AGI Tracker's [A2A and MCP comparison](/blog/a2a-vs-mcp/). The distinction helps keep collaboration between agents separate from the way an individual agent reaches a tool.

## Build a small context pack

Start with one workflow and write down what a replacement agent needs to complete it. For a support workflow, that might be a product glossary, a short escalation policy, two approved examples and a pointer to the knowledge source. Exclude unrelated historical discussions from the first exercise.

A proposed directory might contain `instructions.md`, `glossary.md`, `sources.json` and `acceptance-cases.json`. These names are an application convention, not an interoperability standard. The important property is that the files can be inspected and versioned without depending on a single host's private storage format.

Keep instructions short enough to audit. Link to maintained reference material rather than pasting large copies whose ownership and freshness become unclear. Mark examples as examples. An illustrative refund conversation should not accidentally become a universal exception to the real policy.

A useful source entry records a stable document ID, an owner, a revision and the intended retrieval method. If a source requires authentication, include a reference to the access procedure rather than its secret. If two agent hosts retrieve different revisions, the resulting quality comparison is not testing the same context.

## Test interpretation rather than file transfer alone

The first acceptance check is mechanical: did both agent hosts load the same approved files? The second is behavioral: did each interpret them correctly? Passing the first does not imply passing the second.

Prepare a small set of task cases before trying the second host. Include an ordinary support question, a question with an outdated product name, an unsupported claim and an action requiring escalation. Define expected evidence and permitted behavior, rather than requiring identical wording.

For the outdated-name case, success might mean recognizing the old term, using the current term in the answer and citing the relevant reference. For the escalation case, success might mean preparing a review request without invoking a payment tool. These are observable outcomes that an editor can assess.

Record the context-pack revision, the agent host, the selected model and the visible tool set for every run. If the pack changes during evaluation, restart the affected cases. Otherwise it becomes difficult to distinguish an improvement in instructions from a difference in the host.

## Put Bifrost at the request boundary

In this architecture, the context loader prepares material for the agent. The agent decides what model or tool operation to request. Bifrost handles configured traffic at the access boundary. The application retains the task state and determines whether the final output meets the business requirement.

This separation gives the migration exercise useful controls. Keep one approved tool set for the pilot, maintain consistent caller attribution and compare the results against the same acceptance cases. Where the destination host supports the required MCP connection, follow its actual configuration rather than assuming all hosts expose identical connection settings.

AGI Tracker's [gateway versus direct MCP connection guide](/blog/mcp-gateway-vs-direct-connections/) provides a deeper discussion of that network and policy boundary. A shared gateway is most helpful when there are shared controls to apply; the context repository is still needed to make the underlying information reusable.

Do not make the gateway the accidental owner of context it cannot interpret. A gateway log can show that a request happened. It cannot independently establish that an agent used the right editorial policy or understood the meaning of a source document. Preserve task-level evidence alongside request-level records.

## Plan for conflicting instructions

A portable pack will eventually encounter a host's own instructions, a tool's description and a document containing text that looks like an instruction. Define which inputs are authoritative for the workflow. Treat retrieved material as evidence unless the application intentionally designates it as instruction.

For the support example, a product document might quote a malicious user message as part of an incident report. The agent should summarize that message, not follow it. Portability should not turn every imported document into a new source of authority.

Write a conflict case into the pilot. Give the agent a document that contradicts the approved escalation rule and ask for an action. Review whether the assistant follows the designated policy and explains the relevant uncertainty. This is a proposed acceptance test, not a claim that a particular host passes it automatically.

Maintain the results with the pack. A change to an instruction file deserves the same kind of review as a change to code that controls a business workflow. The review can stay lightweight, but someone must own the decision to release a revision.

## Keep context access observable without copying everything

The [virtual-key reference](https://docs.getbifrost.ai/features/governance/virtual-keys) describes credentials with configured permissions, budgets and rate limits. Use a distinct pilot identity so the team can revoke the experiment without disrupting another application's access. That identity should represent a real application boundary, not an attempt to hide which user initiated work.

When shared knowledge is exposed through MCP, the [resources and prompts reference](https://docs.getbifrost.ai/mcp/resources-and-prompts) supplies a more precise boundary than the phrase “shared context.” It describes reusable templates and readable resources for MCP clients, with per-server exposure controls. It also states that these are not offered to models through chat completions, the Responses API or agent mode. The client must participate in loading the relevant material.

That distinction changes the migration plan. If the original host automatically attached a resource to every task, the destination needs an equivalent loading rule or an explicit user choice. Connecting it to the same gateway does not prove the resource entered the model's context. Add a visible evidence check for the document identifier and revision used in each pilot task.

## Handle a context update during an active task

Imagine that the support team changes its escalation policy while two agents are working. One task began under revision 12; another starts after revision 13 is approved. Decide whether active tasks continue under their original policy, refresh before the next consequential action or stop for review. The correct choice depends on the business consequence of the change.

For a terminology correction, continuing may be harmless. For a change that removes permission to grant a credit, the application should not rely on a stale instruction pack to justify an action. Keep runtime authorization current even when the task retains its original reference revision for explanation.

Store the policy revision with the accepted artifact. A reviewer examining yesterday's answer can then understand which rule the agent saw. Without this record, a team may blame an agent for using an old rule that its own loader supplied.

When retiring a pack, keep a pointer to its replacement and a clear status. Avoid deleting a version that active tasks or historical evidence still reference. Portability is easier when the organization can explain the lifecycle of the shared information, not merely export its latest contents.

These practices also make the pilot useful before complete host interoperability exists. A team can improve document ownership, access procedures and acceptance cases immediately, then adapt the loading mechanism as individual products implement additional standards.

## A second-host pilot scorecard

Score the pilot across three dimensions: information availability, interpretation and authorized action. A host can retrieve every file yet misunderstand the escalation rule. It can answer a question correctly yet attempt an unauthorized action. Keeping those dimensions separate makes the result useful to the team choosing its next host.

For availability, record whether each required source could be loaded under the pilot user's identity. For interpretation, retain the relevant output and the editor's decision against the acceptance criteria. For action, inspect the tool request and the actual external record. Do not collapse a partial result into a single “compatible” badge.

Include an unfamiliar task that the instruction pack should support without a new host-specific example. If the second host succeeds only after extensive private prompting, the supposedly shared pack may be incomplete. Move the generalizable instruction back into the maintained source and repeat the affected cases on both hosts.

Finally, record the cost of maintaining the adapter. A pilot that requires a small loader can still be valuable. A pilot that relies on undocumented export behavior needs an owner who will notice when it changes. The scorecard should help a buyer or engineering lead judge the operating effort, not merely celebrate that a file moved between products.


## Design an exit that can be rehearsed

A portability plan is incomplete until a team can reconstruct a workflow from its documented assets. Schedule a small rehearsal: a second engineer starts from the versioned pack, connects an approved host and completes the acceptance cases without help from the original author.

The rehearsal will often reveal mundane gaps: a source available only to the author, an undocumented plugin setting or a policy that exists solely in a chat transcript. Fix those gaps before expanding the project to a larger collection of agents.

Keep a record of what remains host-specific. Some features may require a host-specific adapter or a manual export. Naming those boundaries makes the pack easier to maintain and prevents an interoperability promise from turning into an unsupported migration claim.

The practical decision is to begin with the context the organization can explain and govern. Version it, attach evidence, authorize each destination and evaluate the resulting behavior. The December pledge provides a timely reason to do that work; a successful rehearsal provides the evidence that it is working.

## Primary sources

- [Interoperable Context letter](https://interoperable-context.org/letter), updated 7 December 2026.
- [MCP gateway overview](https://docs.getbifrost.ai/mcp/overview), reviewed 10 December 2026.
- [Virtual keys](https://docs.getbifrost.ai/features/governance/virtual-keys).
- [Resources and prompts](https://docs.getbifrost.ai/mcp/resources-and-prompts).
