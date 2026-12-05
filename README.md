# GitHub Actions runner prices

<p>
  <a href="https://www.prlane.com/"><img src="https://www.prlane.com/brand/prlane/prlane-symbol-dark.png" alt="" height="24" align="absmiddle"> Proudly uses PRLane</a>
  &nbsp;·&nbsp;
  <a href="https://www.brotskydesigns.com/"><img src="https://www.brotskydesigns.com/apple-touch-icon.png" alt="" height="24" align="absmiddle"> By Brotsky, LLC</a>
</p>

Current per-minute list prices for GitHub Actions runners from GitHub and the
main third-party runner providers, as one JSON file. Every price carries the
URL it was read from and the date it was last checked.

An automated check verifies prices daily and opens a pull request when anything changes.

## Used by

<p>
  <a href="https://www.prlane.com/"><img src="https://www.prlane.com/brand/prlane/prlane-symbol-dark.png" alt="" height="24" align="absmiddle"> PRLane</a>
</p>

PRLane uses this dataset to estimate GitHub Actions costs on pull requests.

## Providers

2-vCPU Linux list price per minute, in USD:

| Provider | x64 | arm64 | Runners listed |
|---|---|---|---|
| [GitHub-hosted runners](https://docs.github.com/en/billing/reference/actions-runner-pricing) | $0.006 | $0.005 | 35 |
| [Blacksmith](https://www.blacksmith.sh/pricing) | $0.004 | $0.0025 | 17 |
| [Depot](https://depot.dev/pricing) | $0.006 | $0.006 | 20 |
| [Namespace](https://namespace.so/pricing) | $0.003 | — | 16 |
| [Ubicloud](https://ubicloud.com/docs/about/pricing) | $0.00125 | $0.00125 | 15 |
| [RunsOn](https://runs-on.com/pricing/) | $0.0007 | — | 9 |
| [WarpBuild](https://www.warpbuild.com/pricing) | $0.004 | $0.003 | 20 |

GitHub Actions retired [macOS 13](https://github.blog/changelog/2025-09-19-github-actions-macos-13-runner-image-is-closing-down/) on December 4, 2025 and [macOS 14](https://github.com/actions/runner-images/issues/15226) on November 2, 2026. The catalog lists current labels for those same priced runner sizes.

BuildJet stopped offering GitHub Actions runners on [March 31, 2026](https://buildjet.com/for-github-actions/blog/we-are-shutting-down).
Its ten rates are retained for historical lookups. Exclude providers with
`retiredOn` when selecting a currently offered runner.

RunsOn runs in your own AWS account, so its prices are published spot
examples plus a yearly license. Namespace lists overage rates in
`usdPerMinute` and in-plan rates in `usdPerMinutePrepaid`. WarpBuild lists
hosted Ubuntu ARM64 on Apple Silicon separately from standard ARM64 and macOS.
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

## Releases

Merging a pull request that bumps `version` in `package.json` publishes that
version to npm from GitHub Actions with provenance.

## License

MIT. Prices are facts gathered from each provider's public pages; check the
provider before relying on them for billing.
