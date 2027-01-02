// Smoke tests for the built package (ESM and CommonJS).
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import prices, { findRunnerByLabel, getProvider, getRunner, usdPerMinute } from "../dist/index.js";

const cjs = createRequire(import.meta.url)("../dist/index.cjs");

for (const api of [{ prices, findRunnerByLabel, getProvider, getRunner, usdPerMinute }, cjs]) {
  assert.equal(api.prices.currency, "USD");
  assert.equal(api.getProvider("github").name, "GitHub-hosted runners");
  assert.equal(api.usdPerMinute({ label: "ubuntu-latest" }), 0.006);
  for (const [label, sku, rate] of [
    ["ubuntu-26.04", "actions_linux", 0.006],
    ["ubuntu-26.04-arm", "actions_linux_arm", 0.005],
    ["windows-2025-vs2026", "actions_windows", 0.01],
    ["windows-11-vs2026-arm", "actions_windows_arm", 0.01],
    ["macos-26", "actions_macos", 0.062],
    ["xcode-27", "actions_macos", 0.062],
    ["macos-26-large", "macos_l", 0.077],
    ["macos-26-xlarge", "macos_xl", 0.102],
    ["xcode-27-xlarge", "macos_xl", 0.102],
  ]) {
    assert.equal(api.findRunnerByLabel(label).runner.sku, sku);
    assert.equal(api.usdPerMinute({ label }), rate);
  }
  for (const version of [13, 14]) {
    for (const suffix of ["", "-large", "-xlarge"]) {
      assert.equal(api.findRunnerByLabel(`macos-${version}${suffix}`), undefined);
    }
  }
  assert.equal(api.usdPerMinute({ label: "BLACKSMITH-4VCPU-UBUNTU-2404" }), 0.008);
  for (const vcpu of [2, 4, 8, 16, 32]) {
    for (const suffix of ["", "-arm"]) {
      const runner = api.findRunnerByLabel(`blacksmith-${vcpu}vcpu-ubuntu-2604${suffix}`, "blacksmith").runner;
      assert.equal(runner.vcpu, vcpu);
      assert.equal(runner.arch, suffix ? "arm64" : "x64");
    }
  }
  for (const vcpu of [6, 12]) {
    for (const version of ["latest", "15", "26", "27"]) {
      assert.equal(api.findRunnerByLabel(`blacksmith-${vcpu}vcpu-macos-${version}`, "blacksmith").runner.vcpu, vcpu);
    }
  }
  for (const version of ["26", "27", "latest"]) {
    const runner = api.findRunnerByLabel(`depot-macos-${version}`, "depot").runner;
    assert.equal(runner.vcpu, 8);
    assert.equal(runner.memoryGb, 20);
    assert.equal(runner.usdPerMinute, 0.08);
  }
  for (const [label, rate] of [["bead-small", 0.001], ["bead", 0.002], ["bead-large", 0.004], ["bead-xlarge", 0.008]]) {
    assert.equal(api.usdPerMinute({ label }), rate);
  }
  assert.match(api.getProvider("bead").billing.notes, /\$0\.0005 per vCPU-minute/);
  assert.match(api.getProvider("blinkvm").billing.rounding, /60-second minimum/);
  for (const [cores, x64Rate, arm64Rate] of [
    [4, 0.0067, 0.0033], [8, 0.0092, 0.0058], [16, 0.0175, 0.0108],
  ]) {
    for (const [arch, prefix, rate] of [["x64", "blink", x64Rate], ["arm64", "blink-arm64", arm64Rate]]) {
      const label = `${prefix}-${cores}vcpu-nvme`;
      const match = api.findRunnerByLabel(label, "blinkvm");
      assert.equal(match.runner.id, `linux-${arch}-${cores}vcpu-nvme`);
      assert.equal(match.runner.arch, arch);
      assert.equal(match.runner.vcpu, cores);
      assert.equal(api.usdPerMinute({ label }), rate);
    }
  }
  for (const [cores, rate] of [[2, 0.002], [4, 0.004], [8, 0.0073], [16, 0.014]]) {
    const label = `blink-${cores}vcpu-kvm`;
    assert.equal(api.findRunnerByLabel(label, "blinkvm").runner.id, `linux-x64-${cores}vcpu`);
    assert.equal(api.usdPerMinute({ label }), rate);
  }
  for (const cores of [2, 4, 8, 16, 24, 28, 32, 48, 64]) {
    const canonical = api.findRunnerByLabel(`zipline-${cores}vcpu`, "zipline").runner;
    const alias = api.findRunnerByLabel(`zipline-${cores}vcpu-ubuntu-2204`, "zipline").runner;
    assert.equal(alias.id, canonical.id);
    assert.equal(alias.usdPerMinute, canonical.usdPerMinute);
  }
  for (const [size, rate] of [[2, 0.000133], [4, 0.000267], [8, 0.0005], [16, 0.000967]]) {
    assert.equal(api.usdPerMinute({ label: `pc-place-${size}gb` }), rate);
  }
  assert.equal(api.usdPerMinute({ providerId: "github", sku: "linux_4_core_arm" }), 0.008);
  assert.equal(api.findRunnerByLabel("depot-ubuntu-24.04-arm-8").provider.id, "depot");
  for (const [label, id, vcpu, memoryGb, rate] of [
    ["warp-ubuntu-2604-arm64-6x-xfast", "linux-arm64-apple-silicon-6vcpu", 6, 14, 0.08],
    ["warp-ubuntu-2604-arm64-12x-xfast", "linux-arm64-apple-silicon-12vcpu", 12, 28, 0.16],
  ]) {
    const match = api.findRunnerByLabel(label);
    assert.equal(match.provider.id, "warpbuild");
    assert.equal(match.runner.id, id);
    assert.equal(match.runner.os, "linux");
    assert.equal(match.runner.arch, "arm64");
    assert.equal(match.runner.vcpu, vcpu);
    assert.equal(match.runner.memoryGb, memoryGb);
    assert.equal(api.usdPerMinute({ label }), rate);
  }
  for (const [labelSize, vcpu, memoryGb, rate] of [
    [2, 4, 8, 0.006], [4, 8, 16, 0.012], [8, 16, 32, 0.024], [16, 26, 64, 0.048],
  ]) {
    for (const image of ["latest", "2404", "2604", "2204"]) {
      const label = ["warp-ubuntu", image, "x64", labelSize + "x", "xfast"].join("-");
      const match = api.findRunnerByLabel(label, "warpbuild");
      assert.equal(match.runner.id, "linux-x64-xfast-" + vcpu + "vcpu");
      assert.equal(match.runner.vcpu, vcpu);
      assert.equal(match.runner.memoryGb, memoryGb);
      assert.equal(api.usdPerMinute({ label }), rate);
    }
  }
  assert.equal(api.usdPerMinute({ providerId: "warpbuild", runnerId: "linux-x64-4vcpu" }), 0.008);
  const byocWindows = api.getRunner("warpbuild", "byoc-windows");
  assert.equal(byocWindows.os, "windows");
  assert.equal(byocWindows.arch, "x64");
  assert.equal(byocWindows.tier, "byoc");
  assert.equal(byocWindows.usdPerMinute, 0.002);
  const vitko = api.findRunnerByLabel("vitko-ubuntu-24.04", "vitko");
  assert.equal(vitko.provider.id, "vitko");
  assert.equal(vitko.runner.vcpu, 2);
  assert.equal(vitko.runner.memoryGb, 8);
  assert.equal(vitko.runner.arch, "x64");
  assert.equal(api.usdPerMinute({ label: "vitko-ubuntu-24.04" }), 0.002);
  assert.equal(api.usdPerMinute({ providerId: "vitko", runnerId: "vitko-ubuntu-24.04" }), 0.002);
  assert.match(vitko.provider.billing.rounding, /whole second/);
  assert.match(vitko.provider.billing.notes, /private repositories/);
  assert.equal(api.usdPerMinute({ label: "no-such-runner" }), undefined);
}
console.log("All package tests passed.");
