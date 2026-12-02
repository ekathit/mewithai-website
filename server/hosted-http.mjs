export const privateHeaders={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"}
export function json(body,status=200,headers={}){return new Response(status===204?null:JSON.stringify(body),{status,headers:{...privateHeaders,'Content-Type':'application/json',...headers}})}
export async function readBoundedJson(request,limit=65536){
 if(request.headers.get('content-encoding')&&!/^identity$/i.test(request.headers.get('content-encoding')))throw Object.assign(Error('Unsupported encoding'),{status:415})
 if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))throw Object.assign(Error('JSON required'),{status:415})
 if(Number(request.headers.get('content-length'))>limit)throw Object.assign(Error('Body too large'),{status:413})
 const reader=request.body?.getReader();if(!reader)throw Object.assign(Error('Body required'),{status:400})
 const chunks=[];let size=0
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Object.assign(Error('Body too large'),{status:413})}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw Object.assign(Error('Invalid JSON'),{status:400})}
}
