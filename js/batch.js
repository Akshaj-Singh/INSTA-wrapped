import { ZipWriter, BlobWriter, BlobReader, configure } from '../vendor/zip.js';
import { draw } from './story/draw.js';
import { download } from './share.js';
import { track } from './analytics.js';
configure({useWebWorkers:false});
let job;
export function cancelBatch(){job?.abort()}
export async function saveAll(button,stats,slides,names,word,demo){
 if(job)return;
 const current=job=new AbortController(),signal=current.signal;
 const original=button.textContent;
 const surface=document.createElement('canvas');
 surface.width=1080;surface.height=1920;
 button.disabled=true;
 const message=button.parentElement.querySelector('[role=status]');
 message.textContent='';
 try{
  await document.fonts.ready;
  const zip=new ZipWriter(new BlobWriter('application/zip'),{level:0});
  for(const [index,slide] of slides.entries()){
   if(signal.aborted)return;
   button.textContent='Packing '+(index+1)+' / '+slides.length;
   const model=slide.render(stats,{...names,word,reveal:false,profileIndex:slide.profileIndex});
   draw(surface,slide,model,stats,index,demo,1);
   const png=await new Promise(resolve=>surface.toBlob(resolve,'image/png'));
   if(signal.aborted)return;
   if(!png)throw new Error('Image failed');
   await zip.add(String(index+1).padStart(2,'0')+'-'+slide.id+'.png',new BlobReader(png),{level:0,signal});
  }
  const blob=await zip.close();
  if(signal.aborted)return;
  download(blob,'Midnight-'+stats.year+'-slides.zip');
  message.textContent='ZIP ready · '+slides.length+' PNGs';
  track('slides_zip_download');
 }catch{
  if(!signal.aborted)message.textContent='Could not create the ZIP. Try fewer slides or save one at a time.';
 }finally{
  surface.width=0;button.disabled=false;button.textContent=original;
  if(job===current)job=null;
 }
}
