import {useLayoutEffect,useMemo,useRef,type ReactElement} from 'react';
import {createPortal} from 'react-dom';
import {useDelayRender} from 'remotion';
import {VIDEO} from '../shared/config';
import {useClientRendering,useClientRasterScale} from './ClientRendering';

// These backgrounds are self-contained SVGs, with all resources embedded.
// Keep their large subtrees out of layout and paint the exact SVG once per frame.
export function Backdrop({children}:{children:ReactElement}){
 const client=useClientRendering(),scale=useClientRasterScale();
 if(!client||scale!==1)return children;
 return <BackdropCanvas>{children}</BackdropCanvas>;
}

function BackdropCanvas({children}:{children:ReactElement}){
 const {delayRender,continueRender,cancelRender}=useDelayRender();
 const target=useRef<HTMLCanvasElement>(null);
 const fragment=useMemo(()=>document.createDocumentFragment(),[]);
 useLayoutEffect(()=>{
  const svg=fragment.firstElementChild!;
  svg.setAttribute('width',String(VIDEO.width));
  svg.setAttribute('height',String(VIDEO.height));
  const markup=new XMLSerializer().serializeToString(svg);
  const url=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml;charset=utf-8'}));
  const image=new Image();
  const handle=delayRender('Dessin du décor animé');
  let done=false;
  const finish=()=>{
   if(done)return;
   done=true;
   image.onload=image.onerror=null;
   URL.revokeObjectURL(url);
   continueRender(handle);
  };
  image.onload=()=>{
   try{
    const ctx=target.current?.getContext('2d');
    if(!ctx)throw Error('Canvas indisponible.');
    ctx.clearRect(0,0,VIDEO.width,VIDEO.height);
    ctx.drawImage(image,0,0);
   }catch(error){cancelRender(error);}
   finally{finish();}
  };
  image.onerror=()=>{cancelRender(Error('Dessin du décor indisponible.'));finish();};
  image.src=url;
  return finish;
 });
 return <>{createPortal(children,fragment)}<canvas ref={target} width={VIDEO.width} height={VIDEO.height} style={{position:'absolute',inset:0}}/></>;
}
