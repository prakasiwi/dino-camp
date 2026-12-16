import type { Values } from "../schemas/game";
type Report = Record<string, Values[]>;
const xml = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function workbook(data: Report) {
  const row = (cells: string[]) =>
    "<Row>" +
    cells
      .map((s) => '<Cell><Data ss:Type="String">' + xml(s) + "</Data></Cell>")
      .join("") +
    "</Row>";
  return (
    '<?xml version="1.0" encoding="utf-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    Object.entries(data)
      .map(([label, items]) => {
        const cols = [...new Set(items.flatMap((x) => Object.keys(x)))];
        return (
          '<Worksheet ss:Name="' +
          xml(label) +
          '"><Table>' +
          row(cols) +
          items
            .map((item) => row(cols.map((col) => item[col] ?? "")))
            .join("") +
          "</Table></Worksheet>"
        );
      })
      .join("") +
    "</Workbook>"
  );
}
export function markdown(data: Report) {
  return (
    "# Dino Camp\n" +
    Object.entries(data)
      .map(
        ([title, rows]) =>
          "\n## " +
          title +
          "\n\n" +
          rows
            .map((r) =>
              Object.entries(r)
                .map(
                  ([key, value]) =>
                    "- **" +
                    key +
                    "** · " +
                    xml(value)
                      .replace(/([\\*_[\]!#`])/g, "\\$1")
                      .replaceAll("\n", "\n  "),
                )
                .join("\n"),
            )
            .join("\n\n"),
      )
      .join("\n")
  );
}
export function download(format: string, data: Report) {
  if (!Object.keys(data).length) {
    alert("Belum ada data yang dibuka untuk bagian ini.");
    return;
  }
  if (format === "PDF") {
    const print = document.createElement("section");
    print.className = "print-journal";
    const add = (tag: string, text: string) => {
      const node = document.createElement(tag);
      node.textContent = text;
      print.append(node);
    };
    add("h1", "Dino Camp · Campfire Journal");
    for (const [name, rows] of Object.entries(data)) {
      add("h2", name);
      for (const row of rows)
        add(
          "p",
          Object.entries(row)
            .map(([k, v]) => k + " · " + v)
            .join("\n"),
        );
    }
    document.body.append(print);
    try {
      window.print();
    } finally {
      print.remove();
    }
    return;
  }
  const excel = format === "Excel";
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([excel ? workbook(data) : markdown(data)], {
      type: excel ? "application/vnd.ms-excel" : "text/markdown;charset=utf-8",
    }),
  );
  link.download = "Dino-Camp." + (excel ? "xml" : "md");
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
}
