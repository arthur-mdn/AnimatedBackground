import {useEffect,useRef,useState} from 'react';
import type {EventCategory} from '../shared/config';
import {isOccasion,occasionIds,occasions,type OccasionId} from '../shared/occasions';
import {CakeIcon,RingIcon,FireworksIcon} from './Icons';

const primary=[
 {id:'birthday',label:'Anniversaire',icon:CakeIcon},
 {id:'wedding',label:'Mariage',icon:RingIcon},
 {id:'new-year',label:'Nouvel An',icon:FireworksIcon}
] as const;
const drawings:Record<OccasionId,string>={
 halloween:'M12 7c-12-5-14 17 0 13 14 4 12-18 0-13Zm0 0q-1-4 3-5M8 11l1 1m7-1-1 1M8 15q4 4 8 0',
 paques:'M12 3C5 3-1 21 12 21S19 3 12 3ZM6 10l3 2 3-2 3 2 3-2M5 16h14',
 noel:'m12 2-6 8h3l-5 5h4l-5 4h18l-5-4h4l-5-5h3ZM12 19v3',
 bienvenue:'M3 21h18M5 21V10a7 7 0 0 1 14 0v11M9 21V10a3 3 0 0 1 6 0v11M12 14h.1',
 felicitations:'M7 3h10v5c0 11-10 11-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 4v5m-4 0h8',
 'message-libre':'M4 20h4L21 7l-4-4L4 16ZM14 6l4 4M13 20h8'
};

export function EventSelector({category,onSelect}:{category:EventCategory;onSelect:(id:EventCategory)=>void}){
 const [open,setOpen]=useState(false);
 const root=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  function outside(e:PointerEvent){
   if(!root.current?.contains(e.target as Node))setOpen(false);
  }
  function escape(e:KeyboardEvent){if(e.key==='Escape')close();}
  document.addEventListener('pointerdown',outside);
  document.addEventListener('keydown',escape);
  return ()=>{
   document.removeEventListener('pointerdown',outside);
   document.removeEventListener('keydown',escape);
  };
 },[open]);
 function close(){
  setOpen(false);
  toggle.current?.focus({preventScroll:true});
 }
 return <div ref={root} className="events"
  onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
  <div className="event-selector" role="group" aria-label="Type d’événement">
   {primary.map(({id,label,icon:Icon})=><button key={id} type="button" aria-pressed={category===id} onClick={()=>{setOpen(false);onSelect(id);}}>
    <Icon/><span>{label}</span>
   </button>)}
   <button type="button" ref={toggle} className="more-events" title="Autres événements"
    aria-label={isOccasion(category)?`Autres événements, ${occasions[category].name} sélectionné`:'Autres événements'}
    data-selected={isOccasion(category)} aria-expanded={open} aria-controls="extra-events" onClick={()=>setOpen(!open)}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
   </button>
  </div>
  <div id="extra-events" role="group" aria-label="Autres événements" hidden={!open}>
   {occasionIds.map(id=><button key={id} type="button" aria-pressed={category===id} onClick={()=>{onSelect(id);close();}}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={drawings[id]}/></svg>
    {occasions[id].name}
   </button>)}
  </div>
 </div>;
}
