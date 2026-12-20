import {writeFileSync,mkdirSync} from "node:fs";
import {example,projections} from "./q41-fixture";
import {markdown} from "../src/features/export";
const reports=projections(await example());
const dir="docs/integration/phase-q4/samples";
mkdirSync(dir,{recursive:true});
writeFileSync("src/review/report-samples.json",JSON.stringify(reports,null,2)+"\n");
for(const [name,data] of Object.entries(reports))
  writeFileSync(dir+"/"+(name==="Archive"?"Facilitator-Archive":"Published-Journal")+".md",markdown(data));
