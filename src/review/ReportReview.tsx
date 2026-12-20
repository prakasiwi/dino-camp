import samples from "./report-samples.json?raw";
import {ReportPanel} from "../features/ReportPreview";
import type {Report} from "../features/reportDocument";

export function ReportReview(){
  const scope=new URLSearchParams(location.search).get("scope")==="archive"?"Archive":"Journal";
  return <main style={{height:"100dvh",overflow:"auto",background:"#fff1ce",padding:"20px"}}>
    <nav>Synthetic review · <a href="?scope=journal">Published Journal</a> · <a href="?scope=archive">Facilitator Archive</a></nav>
    <ReportPanel data={JSON.parse(samples)[scope] as Report} verify={async()=>true}/>
  </main>;
}
