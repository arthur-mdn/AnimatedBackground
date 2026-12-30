import type {BirthdayInput} from '../shared/config';
import {Birthday} from '../video/Birthday';
import {ClientRendering,ForegroundOnly} from '../video/ClientRendering';

type ClientCompositionProps=BirthdayInput&{holdSrc:string;images:Record<string,string>;rasterScale:number};

export function Foreground(input:BirthdayInput){
 return <ForegroundOnly><Birthday {...input}/></ForegroundOnly>;
}

export function ClientComposition({holdSrc,images,rasterScale,...input}:ClientCompositionProps){
 return <ClientRendering assets={{images,holdSrc,rasterScale}}><Birthday {...input}/></ClientRendering>;
}
