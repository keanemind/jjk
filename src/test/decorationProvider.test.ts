import * as assert from "assert";
import { ThemeColor, Uri } from "vscode";
import { getExtensionAPI } from "./extensionApi";

suite("JJDecorationProvider", () => {
  test("decorates only file: and jj: URIs", async () => {
    const {
      decorationProvider: { JJDecorationProvider },
      uri: { toJJUri },
    } = await getExtensionAPI();
    const modified = Uri.file("/repo/modified.txt");
    const untracked = Uri.file("/repo/untracked.txt");

    const provider = new JJDecorationProvider(() => {});
    provider.onRefresh(
      "/repo",
      new Map([
        ["@", [{ type: "M", file: "modified.txt", path: modified.fsPath }]],
      ]),
      new Set([modified.fsPath]),
      new Map(),
    );

    for (const uri of [modified, toJJUri(modified, { rev: "@" })]) {
      assert.strictEqual(provider.provideFileDecoration(uri)?.badge, "M");
    }
    assert.deepStrictEqual(
      provider.provideFileDecoration(untracked)?.color,
      new ThemeColor("jjDecoration.ignoredResourceForeground"),
    );
    for (const uri of [modified, untracked]) {
      assert.strictEqual(
        provider.provideFileDecoration(uri.with({ scheme: "other" })),
        undefined,
      );
    }
  });
});
