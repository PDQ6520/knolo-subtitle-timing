# Subtitle timing triage

An agent receiving five matched subtitle starts needs to choose between shifting every cue, rescaling time, and stopping to inspect an edit. The same global offset cannot fix all three examples. Each example uses invented timestamps in milliseconds. No subtitles, video, model, application code or private inputs are required.

| Search | Expected residuals in ms | Action |
|---|---|---|
| uniform offset | 240, 240, 240, 240, 240 | Advance 240 ms |
| linear drift | 0, 40, 80, 120, 160 | Map around the first anchor |
| abrupt splice | 0, 0, 550, 550, 550 | Check the edit before retiming |

## Reproduce

Run this local example with the CLI installed. It prints a suggested action and a verified citation for the selected rule. Only the predefined rule name appears in the original query. The program reads no dialogue, never edits a subtitle, and sends no timestamps to any service.

    echo '[[1000,3000,5000,7000,9000],[1000,3040,5080,7120,9160]]' | node triage.mjs

Use five or more matched starts, each below 24 hours, in strictly increasing order over at least four seconds. This demo treats a spread of up to 4 ms as stable. Rate previews require at least 40 ms of change, at most 5% rate error and no intermediate residual over 4 ms from the fitted line. A step requires two anchors on each side. These thresholds illustrate a conservative workflow. They have only been checked with synthetic data. The tests cover 250 shifts, 250 rate differences, 250 abrupt changes, 250 isolated outliers and seven input controls.

Use Node 20+ and the published @knolo/cli 6.2.11 with knolo on PATH. Run `node test.mjs` in this folder. The script checks the image hash, parses the numbers in each note, checks the correction or hold condition and repeats receipt verification and citation offline. The recorded commands for the first note are `knolo receipt verify uniform.json --pack skills.v5` and `knolo receipt cite uniform.json --pack skills.v5`.

## Provenance

Built with @knolo/box 0.1.2. Each of the three queries was sent to knolo_search on @knolo/mcp 0.2.4 over stdio with a limit of one. Caller details were removed on export. A receipt verifies the search record against the pinned image. It cannot confirm a translation or identify an edit in an actual film. The arithmetic checks are separate.

SHA-256 `835c218fd6fe00b516e7fdf9d968529d1f23b15416738ba6d35141e86a5c7145`

State root `sha256-61ed93f537d7559c07a1fecf3c8af82bf747e7385d527d83b5ee211df4cae3f9`

## License

These original notes, synthetic examples, tests and scripts are distributed under the [Apache License 2.0](LICENSE). AI assisted the code and documentation. The examples use no real subtitles.
