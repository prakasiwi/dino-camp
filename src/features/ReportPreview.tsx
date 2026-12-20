import {useRef} from "react";
import {backgrounds,forms} from "../schemas/game";
import {Art,GameButton} from "../game/shared/scene";
import {normalize,type Report} from "./reportDocument";
import {download} from "./export";
import "./report.css";

export function ReportPreview({data}:{data:Report}){
  const doc=normalize(data);
  return <section className="camp-report" aria-label={doc.scope}>
    <div className="report-heading">
      <strong>{doc.scope}</strong>
      <h2>{doc.title}</h2>
    </div>
    {doc.sections.map(section=><section key={section.title} className="report-chapter">
      <h3>{section.stage && <Art id={backgrounds[section.stage]}/>}{section.title}</h3>
      {section.groups.map((group,i)=>{
        const icon=forms.find(f=>f.name===group.title)?.prop;
        return <div key={i} className="report-topic">
          {group.title && group.title!==section.groups[i-1]?.title &&
            <h4>{icon && <Art id={icon}/>}{group.title}</h4>}
          {group.bucket && <h5>{group.bucket}</h5>}
          {group.cards.map((card,j)=><div key={j} className="report-answer">
            {card.author && <div className="report-author">
              <strong>{card.author}</strong>
              {card.status && <span>{card.status}</span>}
            </div>}
            {!!Object.keys(card.fields).length && <dl>
              {Object.entries(card.fields).map(([key,value])=><div key={key}>
                <dt>{key}</dt><dd>{value}</dd>
              </div>)}
            </dl>}
          </div>)}
        </div>;
      })}
    </section>)}
  </section>;
}

export function ReportPanel({data,verify}:{data:Report;verify:()=>Promise<boolean>}){
  const container=useRef<HTMLDivElement>(null);
  return <>
    <div className="report-actions">
      {["Markdown","Excel","PDF"].map(format=><GameButton key={format} onClick={async()=>{
        const page=container.current?.querySelector<HTMLElement>(".camp-report");
        if(page && await verify() && page.isConnected) download(format,data,page);
      }}>Export {format}</GameButton>)}
    </div>
    <div ref={container}><ReportPreview data={data}/></div>
  </>;
}
