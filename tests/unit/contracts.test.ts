import { expect, it } from "vitest";
import { forms, validate, type Values } from "../../src/schemas/game";
import { workbook, markdown } from "../../src/features/export";
import { readFileSync } from "node:fs";
const { assets, library } = JSON.parse(
  readFileSync("public/assets/asset-manifest.json", "utf8"),
);
const eligible = [...assets, ...library]
  .filter((x) => x.review !== "check-edge")
  .map((x) => x.id);
for (const f of forms)
  it("validates " + f.name + " independently and uses an eligible prop", () => {
    expect(eligible).toContain(f.prop);
    const data: Values = {};
    for (const field of f.fields)
      data[field.key] =
        field.options?.[0] ??
        (field.key === "recipients"
          ? "a,b"
          : field.key === "url"
            ? "https://example.invalid"
            : "Demo");
    expect(validate(f, data, ["a", "b"])).toEqual(data);
    for (const field of f.fields) {
      if (field.required)
        expect(() =>
          validate(f, { ...data, [field.key]: " " }, ["a", "b"]),
        ).toThrow();
      if (field.options || field.key === "recipients" || field.key === "url")
        expect(() =>
          validate(f, { ...data, [field.key]: "javascript:invalid" }, [
            "a",
            "b",
          ]),
        ).toThrow();
    }
    expect(() =>
      validate(f, { ...data, userId: "unexpected" }, ["a", "b"]),
    ).toThrow();
  });
it("encodes spreadsheet formulas as text and forbids raw HTML in Markdown", () => {
  const data = {
    Overview: [
      { title: "=1+1", notes: "<script> & [secret](http://example.invalid)" },
    ],
  };
  expect(workbook(data)).toContain('ss:Type="String">=1+1');
  expect(workbook(data)).toContain("&lt;script&gt; &amp;");
  expect(markdown(data)).not.toContain("<script>");
  expect(markdown(data)).not.toContain("[secret](");
});
