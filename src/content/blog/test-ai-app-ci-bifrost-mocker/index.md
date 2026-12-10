---
title: "How to test an AI application in CI without calling a live model"
description: "Use Bifrost Mocker for repeatable application tests with controlled responses, failures and latency, while keeping real-model evaluation separate."
pubDate: 2026-12-10
draft: false
coverageGroup: bifrost
tags: ["AI testing", "Developer tools", "Tutorials"]
cover: ./cover.png
coverAlt: "Controlled success, error and latency fixtures reach an application before CI checks its behavior."
faq:
  - q: "What does Mocker prove about an application?"
    a: "It can support tests of application behavior under controlled responses. It does not prove a real model will produce correct answers."
  - q: "Which request types are documented?"
    a: "The reviewed documentation names Chat Completion and Responses requests. Verify any other operation separately."
  - q: "Can unmatched requests reach a real provider?"
    a: "Yes, depending on configuration. The documented default behavior is passthrough, so isolate CI and use an explicit fail-closed plan."
  - q: "Are the examples here benchmark results?"
    a: "No. They are proposed test configurations based on the documented Go API, not measured runs or provider performance claims."
---

An AI application's CI should catch a broken parser, an incorrect loading state or a failed error branch without waiting for a live model to happen to return the right fixture. Controlled responses make those checks repeatable. Real-model quality evaluation remains a separate job.

Bifrost's [Mocker plugin](https://docs.getbifrost.ai/features/plugins/mocker) documents controlled responses for Chat Completion and Responses requests, including rule matching, errors and latency. This guide uses that documented Go API to design a small application-test suite. The code fragments are proposed integration examples, not executed test results or complete standalone programs.

The target application is a support-ticket classifier. Its model boundary returns a JSON object containing a queue and a priority. The application validates that object, displays the classification and routes uncertain cases to a person. CI will test those behaviors independently of which real model is selected later.

![CI sends application cases to controlled success, error and delayed-response fixtures before checking visible behavior](./figure.png)

*Use fixtures to test the application contract, then evaluate model quality with a separate evidence set.*

## Define the application contract first

Write down the expected object before configuring mocks. For example, the queue must be one of `billing`, `technical` or `review`; the priority must be an approved value. The application should not accept an arbitrary queue name simply because the response is valid JSON.

Choose observable assertions. A valid billing fixture should display the billing label and prepare the correct routing action. A malformed fixture should show a recoverable validation state and avoid writing an invalid ticket update. An error fixture should produce the intended retry or escalation behavior.

These assertions concern the application. They do not imply that a live model will classify every ticket correctly. Keep a separate evaluation set with labeled support cases for that question.

| Test layer | Controlled input | Useful assertion |
| --- | --- | --- |
| Parser | Fixed response string | Expected schema accepted or rejected |
| Application flow | Success, error or delayed result | Correct screen state and action |
| Integration | Pinned plugin and client versions | Intended fixture actually intercepted |
| Model evaluation | Real prompts and labeled cases | Classification quality and evidence |
| Production monitoring | Actual accepted tasks | Drift, failures and business outcome |

## Start with one fixed success fixture

Use the plugin in the part of the application that initializes Bifrost. This fragment defines a deterministic response for the chosen provider. The real application supplies its own account configuration and client initialization; follow the vendor's setup reference for that surrounding code.

```go
plugin, err := mocker.NewMockerPlugin(mocker.MockerConfig{
    Enabled: true,
    DefaultBehavior: "error",
    Rules: []mocker.MockRule{
        {
            Name: "billing-fixture",
            Enabled: true,
            Probability: 1.0,
            Conditions: mocker.Conditions{
                Providers: []string{"openai"},
            },
            Responses: []mocker.Response{
                {
                    Type: mocker.ResponseTypeSuccess,
                    Content: &mocker.SuccessResponse{
                        Message: `{"queue":"billing","priority":"normal"}`,
                    },
                },
            },
        },
    },
})
if err != nil {
    return err
}
```

Import `github.com/maximhq/bifrost/plugins/mocker` under the `mocker` alias in the application's Go file. Register the resulting plugin in the configured client's `LLMPlugins` list. Keep initialization errors fatal in the test harness so a broken fixture cannot be mistaken for a successful application run.

The fixture text is an application example. Match its fields to the parser the application actually uses. If the client expects a different operation or structured-output path, verify that contract rather than assuming a chat-text fixture reproduces every provider behavior.

## Make CI fail closed

The documented default for unmatched rules is passthrough. The example explicitly selects an error default. Still, configuration alone should not be the only protection against an unexpected real call. Run CI with no production credentials and an intentional outbound network policy.

Pin the dependency versions used by the suite. Record which request type the application sends and verify that the plugin intercepts it. The documentation also provides a per-request skip mechanism; keep that path out of the offline CI configuration unless a particular test intentionally examines it.

Fail the suite if the expected fixture did not trigger. A test that succeeds because the application returned a cached result or bypassed the model boundary is not exercising the intended integration. Clear relevant caches or choose unique test identifiers where the application requires them.

AGI Tracker's [model testing gateway guide](/blog/ai-gateways-agent-model-testing/) discusses the broader evaluation boundary. The suite here is narrower: a repeatable check of application behavior under known inputs.

## Use one rule per scenario before adding randomness

Keep the first suite easy to diagnose. Run a fixed valid response, a fixed invalid response and a fixed error as separate cases. Give each a descriptive fixture name and explicit expected outcome.

Avoid starting with weighted random success and failure selection. Randomness can be useful for a longer resilience exercise, but a pull-request check should make a failure reproducible. If a case uses a generated value, record that value in the failure report.

For the malformed-response case, return an invalid queue or a truncated object and assert that no routing write occurs. For the empty-response case, assert that the user sees a useful message. For the valid case, verify the actual prepared action, not only that a label appeared.

Review rule precedence when conditions overlap. A broad provider match can accidentally capture a more specific scenario. Keep the scenario's configuration local to its test or use a deliberate priority scheme with a check that the intended rule fired.

## Test error handling as a product behavior

Create a controlled rate-limit error and decide what the user should experience. The response might produce a short retry state followed by an escalation option. It should not show a success badge while the ticket remains unchanged.

The documented response type supports an error object. Configure the error deliberately, and review fallback behavior so the mock error cannot unexpectedly lead to another provider attempt. The plugin's `AllowFallbacks` setting exists for that control; verify it in the exact dependency version.

A proposed failure case should assert the overall attempt count and final application state. If the client and gateway both retry, use an overall deadline to keep the suite bounded. A passing test should not take minutes merely because the default retry policy was never reviewed.

For a deeper look at that interaction, see the [fallback workflow test guide](/blog/test-model-fallback-agent-workflows/). A controlled error is useful evidence only when the team knows which recovery layer handled it.

## Add latency without measuring a model

Mocker documents fixed and uniform latency settings. For an interface check, prefer a fixed delay long enough to observe the loading state. Configure Go durations explicitly, such as `250 * time.Millisecond`; an unqualified integer is not an equivalent millisecond delay.

Use the delayed case to verify cancellation and stale-response handling. Start one classification, change the ticket or leave the screen, then ensure the old response cannot overwrite a newer state. This is an application behavior test, not a performance benchmark.

Avoid narrow wall-clock assertions on a shared CI runner. Check that the expected loading state appears and that the operation completes within a generous test deadline. Real provider latency and network variability belong in a separately instrumented integration or load exercise.

If a timeout case is required, make the simulated delay exceed the application's configured deadline and assert that the application takes its documented timeout path. Record the intended deadline in the test so later configuration changes do not silently invalidate the scenario.

## Keep usage fixtures honest

A mock can return configured token usage. That makes it useful for checking formatting, arithmetic and attribution in a dashboard. It does not create a measured provider bill.

For example, a fixture can verify that the interface displays a usage total and associates it with the right ticket. A separate billing reconciliation exercise must compare real usage records, configured pricing and actual provider invoices.

Name synthetic records so they cannot be confused with production analytics. Exclude the CI tenant or environment from business reporting, or label it explicitly. A convenient fake response should not inflate a team's report of completed customer work.

Store only the synthetic ticket text required by the case. There is usually no reason to copy a real customer's full support history into a repository to test whether a JSON parser rejects an invalid queue.

## Keep a small real-model evaluation lane

Once the application contract passes offline CI, run model evaluation on its own schedule and budget. Use representative labeled cases, record prompt and model versions and inspect the kinds of mistakes that matter to the support team.

A model can produce schema-valid but semantically wrong output. Conversely, a correct classification can still be mishandled by a broken application. Separating the lanes makes both failures easier to diagnose.

When a real-model evaluation reveals a new application failure, create a minimal synthetic regression fixture for that failure where appropriate. Keep the original quality case in the evaluation set. This turns discoveries into repeatable engineering checks without pretending the mock replaces the model evaluation.

## Keep the fixture suite reviewable

Store each fixture next to the assertion it supports. A reviewer should be able to identify the intended application behavior from the test name, the response payload and the expected action. A large catch-all mock configuration becomes difficult to understand when unrelated scenarios share overlapping rules.

For the classifier, keep a small set of named synthetic tickets. One might represent a billing request, another an ambiguous technical issue and a third an unsupported output value. Explain why each exists. Remove a fixture when its corresponding behavior is deliberately retired, rather than retaining an expanding set of unexplained examples.

When a case fails, print the scenario identifier and sanitized actual result. Avoid dumping full production-like transcripts. The [content logging reference](https://docs.getbifrost.ai/features/observability/content-logging) is useful when the test environment also exports gateway telemetry: each destination's content settings deserve review.

## Make fallback and cancellation tests intentional

The [retry and fallback reference](https://docs.getbifrost.ai/features/retries-and-fallbacks) describes recovery across provider attempts. In the offline suite, decide whether a scenario is testing that recovery or testing the application's immediate error handling. Do not let the two purposes become mixed accidentally.

For an immediate error case, configure the mock response and surrounding client so no real fallback is possible. For a recovery case, provide controlled outcomes for the attempts the scenario expects and verify the final application state. Keep the attempt budget small and explicit.

Cancellation needs its own assertion. After the user abandons a ticket classification, a delayed result should not update another ticket or trigger an old routing action. Verify the application's cancellation token or stale-result guard at the boundary it actually controls.

Also test a parser failure after a successful transport response. An HTTP success does not imply valid application output. The classifier should reject an unknown queue even when the model request itself completed normally.

The resulting report should distinguish transport failure, validation failure, user cancellation and successful classification. These are meaningful product states with different recovery behavior. A single generic “AI failed” flag hides too much to serve as a reliable regression signal.

This is where controlled fixtures earn their place in CI: each scenario represents a known contract, runs without provider access and gives an engineer a specific explanation when that contract changes.

## Protect against a mock that passes for the wrong reason

Deliberately break one assertion before adopting the suite. Change the fixture's queue to a disallowed value and confirm that the expected valid-case test fails. Then restore it and break the parser's validation in a temporary local experiment. The invalid-case test should fail as well. These are suggested checks, not experiments performed for this article.

Also confirm the application used the intended response. An old fixture, a cached result or a stub above the gateway can make a test green while bypassing the newly configured plugin. Inspect the fixture's recorded trigger evidence or add a scenario-specific marker that the application test can identify without affecting production behavior.

Avoid reproducing every line of the parser in the expected result. Assert the business outcome and the important rejection conditions. A test that copies the implementation's mistake into its expectation provides little protection.

When the suite becomes slow or flaky, inspect retries, generated values and shared test state before increasing every timeout. The purpose of offline fixtures is controlled evidence. Preserve that property as the application and its selected models evolve.


## A practical release gate

Before making the suite mandatory, ask another engineer to run it from a clean checkout without provider credentials. Verify that it exercises the intended requests, fails on invalid output and produces a useful report when the fixture configuration is broken.

Document the dependency version, the offline boundary and the deliberate exceptions. Keep tests close to observable application requirements so they remain valuable when the selected model changes.

Bifrost Mocker is useful here because it creates controlled conditions at a real application boundary. The resulting evidence is precise: the application behaved correctly for the chosen fixture. Keep that claim separate from the quality, speed and cost of a live model.

## Primary source

- [Mocker plugin configuration and Go examples](https://docs.getbifrost.ai/features/plugins/mocker), reviewed 10 December 2026.
- [Content logging](https://docs.getbifrost.ai/features/observability/content-logging).
- [Retries and fallbacks](https://docs.getbifrost.ai/features/retries-and-fallbacks).
