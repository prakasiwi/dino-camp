import type { Values } from "../schemas/game";
import {normalize, type Report} from "./reportDocument";
const xml = (s: string) =>
  s
    .replace(/\r\n?/g, "\n")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function workbook(data: Report) {
  const doc=normalize(data);
  const sheets=doc.sections.map(section=>{
    const rows:Values[]=[];
    if(doc.scope && !section.stage) rows.push({"Report":doc.title,"Scope":doc.scope});
    for(const g of section.groups) for(const card of g.cards) {
      rows.push({
        ...(g.title?{Aktivitas:g.title}:{}),
        ...(g.bucket?{Cuaca:g.bucket}:{}),
        ...(card.author?{Nama:card.author}:{}),
        ...(card.status?{Publikasi:card.status}:{}),
        ...card.fields,
      });
    }
    return {name:section.title,rows};
  });
  const row = (cells: string[]) =>
    "<Row>" +
    cells
      .map((s) => '<Cell><Data ss:Type="String">' + xml(s) + "</Data></Cell>")
      .join("") +
    "</Row>";
  return (
    '<?xml version="1.0" encoding="utf-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +
    sheets.map(({name:label,rows:items}) => {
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
// Escape markup only at the Markdown boundary. Literal ampersands stay readable.
function md(value:string) {
  return value.replace(/\r\n?/g,"\n")
    .replace(/&(?=#?\w+;)/g,"&amp;")
    .replaceAll("<","&lt;").replaceAll(">","&gt;")
    .replace(/([\\*_[\]!#`~|])/g,"\\$1")
    .replace(/^([ \t]*)(\d+)([.)])(?=\s)/gm,"$1$2\\$3")
    .replace(/^([ \t]*)([-+])(?=\s|-)/gm,"$1\\$2")
    .replace(/^(\s*)=(?==)/gm,"$1\\=")
    .replaceAll("\n","\\\n");
}
export function markdown(data: Report) {
  const doc=normalize(data);
  const lines=["# "+md(doc.title)];
  if(doc.scope) lines.push("**"+doc.scope+"**");
  for(const section of doc.sections){
    lines.push("## "+(section.stage ? section.title : md(section.title)));
    let previous="";
    for(const group of section.groups){
      if(group.title && previous!==group.title) lines.push("### "+md(group.title));
      previous=group.title;
      if(group.bucket) lines.push("#### "+md(group.bucket));
      for(const card of group.cards){
        if(card.author) lines.push((group.bucket?"##### ":"#### ")+md(card.author));
        if(card.status) lines.push("**Publikasi** · "+card.status);
        for(const [key,value] of Object.entries(card.fields))
          lines.push("**"+md(key)+"**\\\n"+md(value));
      }
    }
  }
  return lines.join("\n\n")+"\n";
}
export function download(format:string,data:Report,preview:HTMLElement) {
  if(format==="PDF"){
    const print=preview.cloneNode(true) as HTMLElement;
    print.classList.add("print-journal");
    print.querySelectorAll("img").forEach(img=>img.remove());
    document.body.append(print);
    try {window.print();} finally {print.remove();}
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
