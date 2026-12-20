import type { IncomingMessage, ServerResponse } from "node:http";
import type { Command,Result } from "../src/schemas/game";

// Only the HTTP transport is local. The hosted runner supplies the production handler.
export async function invoke(handler:(req:IncomingMessage,res:ServerResponse)=>Promise<void>,
  token:string,body:Command):Promise<Result>{
  const headers={"content-type":"application/json",authorization:"Bearer "+token};
  let raw="", cache="";
  const response={
    statusCode:200,
    setHeader(key:string,value:string){ if(key==="Cache-Control") cache=value; },
    end(text:string){ raw=text; }
  };
  await handler({method:"POST",headers,body} as unknown as IncomingMessage,
    response as unknown as ServerResponse);
  if(!cache.includes("no-store") || !raw || (token && raw.includes(token)))
    throw Error("Unsafe response boundary");
  const result=JSON.parse(raw);
  if(response.statusCode!==200) throw Error(result.error);
  return result;
}
