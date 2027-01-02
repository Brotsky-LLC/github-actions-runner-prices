# GitHub Actions runner prices

`@brotskyllc/github-actions-runner-prices` provides source-linked per-minute list prices for GitHub-hosted Actions runners and third-party runner providers. Read the JSON dataset directly or look up a price by a known runner label or provider SKU.

[npm package](https://www.npmjs.com/package/@brotskyllc/github-actions-runner-prices) · [License](./LICENSE)

<p>
  <a href="https://www.prlane.com/"><img src="https://www.prlane.com/brand/prlane/prlane-symbol-dark.png" width="24" alt=""> Proudly built for PRLane</a>
  ·
  <a href="https://www.brotskydesigns.com/"><img src="https://www.brotskydesigns.com/apple-touch-icon.png" width="24" height="24" alt=""> By Brotsky</a>, LLC
</p>

Maintained by [Brotsky, LLC](https://github.com/Brotsky-LLC) for
[PRLane.com](https://prlane.com). Prices are checked
daily by an automated check that opens a pull request when anything changes.

## Providers

2-vCPU Linux list price per minute, in USD:

| Provider | x64 | arm64 | Runners listed |
|---|---|---|---|
| [GitHub-hosted runners](https://docs.github.com/en/billing/reference/actions-runner-pricing) | $0.006 | $0.005 | 35 |
| [Blacksmith](https://www.blacksmith.sh/pricing) | $0.004 | $0.0025 | 17 |
| [Depot](https://depot.dev/pricing) | $0.006 | $0.006 | 20 |
| [Namespace](https://namespace.so/pricing) | $0.003 | — | 16 |
| [Ubicloud](https://ubicloud.com/docs/about/pricing) | $0.00125 | $0.00125 | 15 |
| [RunsOn](https://runs-on.com/pricing/) | $0.001 | — | 9 |
| [WarpBuild](https://www.warpbuild.com/pricing) | $0.004 | $0.003 | 24 |
| [bead](https://bead.run/pricing) | $0.001 | — | 4 |
| [BlinkVM](https://blinkvm.dev/pricing/) | $0.002 | $0.0016 | 14 |
| [PC Place](https://pc.place/guides/github-actions-runners) | $0.000267 | — | 4 |
| [Zipline](https://zipline.fast/pricing) | $0.002 | — | 9 |
| [Vitko Runners](https://runners.vitko.inc/pricing.json) | $0.002 | — | 1 |

PC Place's just-in-time runner rates are billed per second while the job VM exists. Its provider guide says new GitHub App installations are paused (observed December 26, 2026); these rates do not describe the separately billed persistent self-hosted PCs.

GitHub Actions retired [macOS 13](https://github.blog/changelog/2025-09-19-github-actions-macos-13-runner-image-is-closing-down/) on December 4, 2025 and [macOS 14](https://github.com/actions/runner-images/issues/15226) on November 2, 2026. The catalog lists current labels for those same priced runner sizes.

BuildJet stopped offering GitHub Actions runners on [March 31, 2026](https://buildjet.com/for-github-actions/blog/we-are-shutting-down).
Its ten rates are retained for historical lookups. Exclude providers with
`retiredOn` when selecting a currently offered runner.

RunsOn runs in your own AWS account, so its prices are published spot
examples including the EC2 instance, gp3 disk and public IPv4; license and
control plane costs are separate. BlinkVM bills runner execution per second
with a 60-second minimum per job, excluding VM boot and teardown. Its six
local NVMe runners are listed separately from standard runners; x64 KVM aliases
use the same standard rates. Zipline's documented Ubuntu 22.04 and 26.04
suffixes resolve to the same priced size. Vitko bills per second with no per-job
minimum; its standard runner is available only to eligible US and Argentina
organizations with private repositories. Namespace lists overage rates in
`usdPerMinute` and in-plan rates in `usdPerMinutePrepaid`. WarpBuild lists
hosted Ubuntu ARM64 on Apple Silicon separately from standard ARM64 and macOS.
It also lists the four x86-64 bare-metal xfast shapes separately from standard x86-64.
Its BYOC rates cover the WarpBuild fee only, not your cloud compute bill.

## Install

```sh
npm install @brotskyllc/github-actions-runner-prices
```

## Use

```ts
import prices, {
  findRunnerByLabel,
  getProvider,
  usdPerMinute,
} from "@brotskyllc/github-actions-runner-prices";

usdPerMinute({ label: "ubuntu-latest" }); // 0.006
usdPerMinute({ label: "blacksmith-4vcpu-ubuntu-2404" }); // 0.008
usdPerMinute({ providerId: "github", sku: "linux_4_core_arm" }); // 0.008

findRunnerByLabel("depot-ubuntu-24.04-arm-8");
// { provider: { id: "depot", … }, runner: { usdPerMinute: 0.024, sourceUrl: "…", lastChecked: "…" } }

getProvider("ubicloud")?.runners.length;
prices.lastUpdated; // "YYYY-MM-DD"
```

The raw data is also exported as `@brotskyllc/github-actions-runner-prices/prices.json`,
and is available without npm at
`https://raw.githubusercontent.com/Brotsky-LLC/github-actions-runner-prices/main/prices.json`.

## Data format

See [`prices.schema.json`](prices.schema.json). Each runner has:

| Field | Meaning |
|---|---|
| `id` | Stable id, unique within the provider |
| `sku` | Provider billing SKU (GitHub) |
| `labels` | `runs-on` labels that select this runner, where known |
| `os`, `arch`, `vcpu`, `memoryGb` | Machine shape |
| `usdPerMinute` | List price per billed minute (pay-as-you-go or overage) |
| `usdPerMinutePrepaid` | In-plan rate, when it differs |
| `estimate` | `true` when the price is a published example that varies |
| `sourceUrl` | Page the price was read from |
| `lastChecked` | Date the price was last checked against `sourceUrl` |

Prices are list prices before free minutes, plan credits, discounts or
storage add-ons. Each provider's `billing` block describes those in words.

## Contributing

Prices change. If you spot one that is out of date, open a pull request that
edits `prices.json`, updates `lastChecked` and `sourceUrl`, and passes
`npm test`. New providers are welcome. See [REFRESH.md](REFRESH.md) for how
the daily audit works.

## Frequently asked questions

### Can I use these prices to calculate a GitHub Actions bill?

You can estimate runner usage costs from published per-minute rates. Your bill also depends on factors such as included minutes, discounts, and provider-specific terms.

## Releases

Merging a pull request that bumps `version` in `package.json` publishes that
version to npm from GitHub Actions with provenance.

## License

MIT. Prices are facts gathered from each provider's public pages; check the
provider before relying on them for billing.
