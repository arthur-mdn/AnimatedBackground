import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player,type PlayerRef} from '@remotion/player';
import {Birthday} from '../video/Birthday';
import {PreviewPerformance,needsLightweightPreview} from '../video/PreviewPerformance';
import {gardenPalettes} from '../shared/garden';
import {defaults,inputSchema,isValidYear,templates,VIDEO,type BirthdayInput} from '../shared/config';
import {useClientExport,ClientExportStatus} from './ClientExport';
import {Fonts} from '../video/Fonts';
import {RoseSwatch} from './RoseSwatch';
import {WeddingSwatch} from './WeddingSwatch';
import {ChildhoodSwatch} from './ChildhoodSwatch';
import {FestiveSwatch} from './FestiveSwatch';
import {VowsSwatch} from './VowsSwatch';
import {WatercolorPalette,watercolorColors} from '../video/WatercolorPalette';
import {NocturneSwatch} from './NocturneSwatch';
import {CustomColorSwatch} from './CustomColorSwatch';
import {ornaments} from '../shared/ornaments';
import {CelebrationIcon} from '../video/CelebrationIcon';
import {NocturnePalette} from '../video/NocturnePalette';
import {nocturnePalettes} from '../shared/nocturne';
import {fireworksPalettes,heartsPalettes} from '../shared/festive';
import {childhoodPalettes} from '../shared/childhood';
import {vowsPalettes} from '../shared/vows';
import {CheckIcon,RestartIcon,LoopIcon,PencilIcon,CloseIcon,CakeIcon,RingIcon,FireworksIcon,VideoIcon,SpinnerIcon} from './Icons';
import './style.css';
const events=[
 {id:'birthday',label:'Anniversaire',icon:CakeIcon},
 {id:'wedding',label:'Mariage',icon:RingIcon},
 {id:'new-year',label:'Nouvel An',icon:FireworksIcon}
] as const;
function initial(){try{const parsed=inputSchema.safeParse(JSON.parse(localStorage.getItem('atelier-form')||'null'));return parsed.success?parsed.data:defaults;}catch{return defaults;}}
function templateSwatch(input:BirthdayInput,templateId:BirthdayInput['templateId']){
 if(templateId==='minuit')return <FestiveSwatch kind="fireworks" fireworks={input.newYearPalette} year={isValidYear(input.year)?input.year:defaults.year}/>;
 if(templateId==='feux-artifice'||templateId==='coeurs-aquarelle')return <FestiveSwatch kind={templateId==='feux-artifice'?'fireworks':'hearts'} fireworks={input.fireworksPalette} hearts={input.heartsPalette}/>;
 if(templateId==='rose-poudre')return <WatercolorPalette base={input.watercolorColor}><RoseSwatch/></WatercolorPalette>;
 if(templateId==='ballon-enfance')return <ChildhoodSwatch palette={input.childhoodPalette}/>;
 if(templateId==='jardin-mariage')return <WeddingSwatch palette={input.gardenPalette}/>;
 if(templateId==='sceau-voeux')return <VowsSwatch palette={input.vowsPalette}/>;
 return <NocturnePalette palette={input.nocturnePalette} customColor={input.nocturneColor}><NocturneSwatch/></NocturnePalette>;
}
function App(){
 const [input,setInput]=useState<BirthdayInput>(initial);
 const clientExport=useClientExport(input);
 const selectedTemplate=templates.find(template=>template.id===input.templateId)!;
 const category=selectedTemplate.category;
 const lastTemplates=useRef<Record<typeof category,BirthdayInput['templateId']>>({
  birthday:'rose-poudre',wedding:'jardin-mariage','new-year':'minuit'
 });
 function switchEvent(next:typeof category){
  lastTemplates.current[category]=input.templateId;
  update('templateId',lastTemplates.current[next]);
 }
 const fireworksKey=category==='new-year'?'newYearPalette':'fireworksPalette';
 const [loop,setLoop]=useState(true);
 const [durationOpen,setDurationOpen]=useState(false);
 const [durationDraft,setDurationDraft]=useState(String(input.durationSeconds));
 useEffect(()=>setDurationDraft(String(input.durationSeconds)),[input.durationSeconds]);
 const feedback=useRef<HTMLDivElement>(null);
 const player=useRef<PlayerRef>(null),valid=inputSchema.safeParse(input);
 const preview=valid.success?valid.data:{
  ...input,firstName:input.firstName||'Votre prénom',age:input.age||defaults.age,
  year:isValidYear(input.year)?input.year:defaults.year
 };
 useEffect(()=>{if(valid.success)localStorage.setItem('atelier-form',JSON.stringify(valid.data));},[input]);
 useEffect(()=>{if((clientExport.active||clientExport.error)&&window.matchMedia('(max-width: 760px)').matches)feedback.current?.scrollIntoView({behavior:'smooth',block:'nearest'});},[clientExport.active,clientExport.error]);
 function update<K extends keyof BirthdayInput>(key:K,value:BirthdayInput[K]){setInput(p=>({...p,[key]:value}));}
 function generate(){
  if(!valid.success||!clientExport.ready||clientExport.active)return;
  player.current?.pause();
  void clientExport.generate(valid.data);
 }
 return <PreviewPerformance enabled={needsLightweightPreview(navigator.userAgent)}><Fonts/>
 <div className="workspace"><aside><section><div className="section-heading"><span>01</span><h2>L’ambiance</h2></div><div className="event-selector" role="group" aria-label="Type d’événement">
  {events.map(({id,label,icon:Icon})=><button key={id} type="button" aria-pressed={category===id} onClick={()=>switchEvent(id)}>
   <Icon/><span>{label}</span>
  </button>)}
 </div>
 <div className="template-list">{templates.filter(template=>template.category===category).map(template=><button key={template.id} className={`template ${input.templateId===template.id?'selected':''}`} type="button" aria-pressed={input.templateId===template.id} onClick={()=>update('templateId',template.id)}>{templateSwatch(input,template.id)}<span><strong>{template.name}</strong><small>{template.description}</small></span>{input.templateId===template.id&&<span className="check"><CheckIcon/></span>}</button>)}</div>{input.templateId==='jardin-mariage'&&<div className="palette-settings"><div className="palette-heading"><span>Couleur de l’ambiance</span><span className="palette-current">{gardenPalettes.find(p=>p.id===input.gardenPalette)?.name}</span></div><div className="palette-options" role="group" aria-label="Palettes Jardin">{gardenPalettes.map(palette=><button type="button" key={palette.id} className="palette-option" style={{backgroundColor:palette.swatch}} title={palette.name} aria-label={palette.name} aria-pressed={input.gardenPalette===palette.id} onClick={()=>update('gardenPalette',palette.id)}>{input.gardenPalette===palette.id&&<CheckIcon/>}</button>)}</div></div>}{input.templateId==='sceau-voeux'&&<div className="palette-settings"><div className="palette-heading"><span>Couleur de l’ambiance</span><span className="palette-current">{vowsPalettes.find(p=>p.id===input.vowsPalette)?.name}</span></div><div className="palette-options" role="group" aria-label="Palettes Vœux">{vowsPalettes.map(palette=><button type="button" key={palette.id} className="palette-option" style={{backgroundColor:palette.swatch}} title={palette.name} aria-label={palette.name} aria-pressed={input.vowsPalette===palette.id} onClick={()=>update('vowsPalette',palette.id)}>{input.vowsPalette===palette.id&&<CheckIcon/>}</button>)}</div></div>}{input.templateId==='ballon-enfance'&&<div className="palette-settings"><div className="palette-heading"><span>Couleur de l’ambiance</span><span className="palette-current">{childhoodPalettes.find(p=>p.id===input.childhoodPalette)?.name}</span></div><div className="palette-options" role="group" aria-label="Palettes Enfance">{childhoodPalettes.map(palette=><button type="button" key={palette.id} className="palette-option" style={{backgroundColor:palette.swatch}} title={palette.name} aria-label={palette.name} aria-pressed={input.childhoodPalette===palette.id} onClick={()=>update('childhoodPalette',palette.id)}>{input.childhoodPalette===palette.id&&<CheckIcon/>}</button>)}</div></div>}
 {(input.templateId==='feux-artifice'||category==='new-year')&&<div className="palette-settings">
  <div className="palette-heading"><span>Couleur de l’ambiance</span><span className="palette-current">{fireworksPalettes.find(p=>p.id===input[fireworksKey])?.name}</span></div>
  <div className="palette-options" role="group" aria-label={`Palettes ${selectedTemplate.name}`}>{fireworksPalettes.map(palette=>
   <button type="button" key={palette.id} className="palette-option" style={{background:`linear-gradient(145deg,${palette.background} 45%,${palette.face})`}} title={palette.name} aria-label={palette.name} aria-pressed={input[fireworksKey]===palette.id} onClick={()=>update(fireworksKey,palette.id)}>
    {input[fireworksKey]===palette.id&&<CheckIcon/>}
   </button>)}</div>
 </div>}
 {input.templateId==='coeurs-aquarelle'&&<div className="palette-settings"><div className="palette-heading"><span>Couleur de l’ambiance</span><span className="palette-current">{heartsPalettes.find(p=>p.id===input.heartsPalette)?.name}</span></div><div className="palette-options" role="group" aria-label="Palettes Tendresse">{heartsPalettes.map(palette=><button type="button" key={palette.id} className="palette-option" style={{background:`linear-gradient(145deg,${palette.background} 45%,${palette.face})`}} title={palette.name} aria-label={palette.name} aria-pressed={input.heartsPalette===palette.id} onClick={()=>update('heartsPalette',palette.id)}>{input.heartsPalette===palette.id&&<CheckIcon/>}</button>)}</div></div>}{input.templateId==='rose-poudre'&&<><div className="palette-settings"><div className="palette-heading"><span>Couleur de l’ambiance</span></div><div className="palette-options" role="group" aria-label="Palettes aquarelle">{watercolorColors.map(palette=><button type="button" key={palette.value} className="palette-option" style={{backgroundColor:palette.value}} title={palette.name} aria-label={palette.name} aria-pressed={input.watercolorColor.toLowerCase()===palette.value.toLowerCase()} onClick={()=>update('watercolorColor',palette.value)}>{input.watercolorColor.toLowerCase()===palette.value.toLowerCase()&&<CheckIcon/>}</button>)}<CustomColorSwatch value={input.watercolorColor} selected={!watercolorColors.some(p=>p.value.toLowerCase()===input.watercolorColor.toLowerCase())} label="Couleur personnalisée de l’aquarelle" onChange={value=>update('watercolorColor',value)}/></div></div><div className="ornament-settings"><div className="palette-heading"><span>Icône décorative</span><span className="palette-current">{ornaments.find(icon=>icon.id===input.ornament)?.name}</span></div><div className="ornament-options" role="group" aria-label="Icône décorative">{ornaments.map(icon=><button key={icon.id} type="button" className="ornament-option" title={icon.name} aria-label={icon.name} aria-pressed={input.ornament===icon.id} onClick={()=>update('ornament',icon.id)}><CelebrationIcon kind={icon.id}/></button>)}</div></div><label className="gold-toggle"><span>Pépites scintillantes</span><span className="toggle-choice"><span>{input.showGoldNuggets?'Oui':'Non'}</span><input className="toggle-switch" type="checkbox" role="switch" aria-label="Afficher les pépites d’or" checked={input.showGoldNuggets} onChange={e=>update('showGoldNuggets',e.target.checked)}/></span></label></>}{input.templateId==='bleu-minuit'&&<div className="palette-settings"><div className="palette-heading"><span>Couleur de l’ambiance</span><span className="palette-current">{input.nocturnePalette==='custom'?'Personnalisée':nocturnePalettes.find(p=>p.id===input.nocturnePalette)?.name}</span></div><div className="palette-options nocturne-options" role="group" aria-label="Palettes nocturnes">{nocturnePalettes.map(palette=><button type="button" key={palette.id} className="palette-option" style={{background:`linear-gradient(145deg,${palette.swatch},${palette.horizon})`}} title={palette.name} aria-label={palette.name} aria-pressed={input.nocturnePalette===palette.id} onClick={()=>update('nocturnePalette',palette.id)}>{input.nocturnePalette===palette.id&&<CheckIcon/>}</button>)}<CustomColorSwatch value={input.nocturnePalette==='custom'?input.nocturneColor:nocturnePalettes.find(p=>p.id===input.nocturnePalette)!.swatch} selected={input.nocturnePalette==='custom'} label="Couleur personnalisée de Nocturne" onChange={value=>setInput(previous=>({...previous,nocturnePalette:'custom',nocturneColor:value}))}/></div></div>}</section>
 {category==='new-year'?<section>
  <div className="section-heading"><span>02</span><h2>Vos vœux</h2></div>
  <label>Année<span className="required" aria-hidden="true">*</span>
   <input required inputMode="numeric" pattern="[1-9][0-9]{3}" maxLength={4} placeholder={defaults.year}
    value={input.year} onChange={e=>update('year',e.target.value)} aria-invalid={!isValidYear(input.year)}/>
  </label>
  <label><span className="field-heading">Message<span className="optional">facultatif</span></span>
   <input value={input.newYearMessage} maxLength={60} placeholder={defaults.newYearMessage} onChange={e=>update('newYearMessage',e.target.value)}/>
  </label>
  <div className="counter">{input.newYearMessage.length} / 60 caractères</div>
 </section>:category==='wedding'?<section><div className="section-heading"><span>02</span><h2>Les mariés</h2></div><label>Prénom de la mariée<span className="required" aria-hidden="true">*</span><input required value={input.brideName} maxLength={30} placeholder="Laura" onChange={e=>update('brideName',e.target.value)}/></label><label>Prénom du marié<span className="required" aria-hidden="true">*</span><input required value={input.groomName} maxLength={30} placeholder="Maxime" onChange={e=>update('groomName',e.target.value)}/></label><label className="reverse-names"><input type="checkbox" checked={input.reverseNames} onChange={e=>update('reverseNames',e.target.checked)}/><span>Inverser l’ordre d’affichage des prénoms</span></label><label>Date du mariage<span className="required" aria-hidden="true">*</span><input required type="date" value={input.weddingDate} onInput={e=>update('weddingDate',e.currentTarget.value)} onChange={e=>update('weddingDate',e.target.value)}/></label><label><span className="field-heading">Phrase au-dessus des prénoms<span className="optional">facultatif</span></span><input value={input.weddingMessage} maxLength={100} placeholder="Votre phrase" onChange={e=>update('weddingMessage',e.target.value)}/></label><div className="counter">{input.weddingMessage.length} / 100 caractères</div></section>:<section><div className="section-heading"><span>02</span><h2>La personne à l’honneur</h2></div><div className="fields"><label>Prénom<span className="required" aria-hidden="true">*</span><input required value={input.firstName} maxLength={30} onChange={e=>update('firstName',e.target.value)} placeholder="Prénom"/></label><label className="age-field">Âge<span className="required" aria-hidden="true">*</span><input required aria-required="true" type="number" min="1" max="120" value={Number.isNaN(input.age)?'':input.age} onChange={e=>update('age',e.target.valueAsNumber)}/></label></div><label><span className="field-heading">Message, ligne 1<span className="optional">facultatif</span></span><input value={input.messageLine1} maxLength={40} onChange={e=>update('messageLine1',e.target.value)} placeholder="Joyeux"/></label><div className="counter">{input.messageLine1.length} / 40 caractères</div><label><span className="field-heading">Message, ligne 2<span className="optional">facultatif</span></span><input value={input.messageLine2} maxLength={60} onChange={e=>update('messageLine2',e.target.value)} placeholder="Anniversaire"/></label><div className="counter">{input.messageLine2.length} / 60 caractères</div></section>}
 <section><div className="section-heading"><span>03</span><h2>Durée de l’animation</h2></div><div className="duration-row"><button type="button" className="duration-value" aria-label="Personnaliser la durée" aria-expanded={durationOpen} aria-controls="duration-settings" onClick={()=>setDurationOpen(value=>!value)}><strong>{input.durationSeconds} <small>secondes</small></strong><PencilIcon/></button>{durationOpen&&<button type="button" className="duration-close" aria-label="Fermer le réglage de durée" onClick={()=>setDurationOpen(false)}><CloseIcon/></button>}</div>{durationOpen&&<div id="duration-settings" className="duration-settings"><label>Durée précise (secondes)<input type="number" min={30} max={180} step={1} value={durationDraft} onChange={e=>setDurationDraft(e.target.value)} onBlur={()=>{const value=Number(durationDraft);if(Number.isInteger(value)&&value>=30&&value<=180)update('durationSeconds',value);else setDurationDraft(String(input.durationSeconds));}} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/></label><input aria-label="Durée de la vidéo" className="range" type="range" min={30} max={180} step={1} value={input.durationSeconds} onChange={e=>update('durationSeconds',+e.target.value)}/><div className="range-label"><span>30 secondes</span><span>3 minutes</span></div><p className="hint">9 s d’apparition · {input.durationSeconds-18} s de lecture · 9 s de sortie</p></div>}</section>
 <p className="export-local-note" role="status" id="export-note">
  {clientExport.capability==='checking'?'Vérification de l’export sur cet appareil…':
   clientExport.capability==='unsupported'?'Cet appareil ne permet pas l’export MP4 dans ce navigateur. Essayez un navigateur à jour ou un autre appareil.':
   'La vidéo est générée sur votre appareil. Gardez cet onglet ouvert.'}
 </p>
 <button type="button" className="generate" aria-describedby="export-note" disabled={clientExport.active||!clientExport.ready||!valid.success} onClick={generate}>
  {clientExport.active?<SpinnerIcon/>:<VideoIcon/>}
  <span>{clientExport.capability==='checking'?'Vérification de l’appareil…':!clientExport.ready?'Export indisponible':clientExport.active?'Génération en cours…':'Générer la vidéo'}</span>
 </button>
 {!valid.success&&<p className="error">{valid.error.issues[0].message}</p>}
 <div ref={feedback} className="render-feedback"><ClientExportStatus state={clientExport}/></div></aside>
 <article><div className="preview-heading"><span className="eyebrow">APERÇU EN DIRECT</span></div><div className="player-wrap"><Player ref={player} component={Birthday} inputProps={preview} durationInFrames={input.durationSeconds*30} compositionWidth={VIDEO.width} compositionHeight={VIDEO.height} fps={30} controls loop={loop} initialFrame={360} style={{width:'100%',aspectRatio:'16/9'}} showVolumeControls={false} acknowledgeRemotionLicense/></div><div className="preview-footer"><button type="button" className="preview-control" onClick={()=>player.current?.seekTo(0)}><RestartIcon/>Revenir au début</button><label className="loop-toggle preview-control"><span className="loop-label"><LoopIcon/>Lecture en boucle</span><span className="toggle-choice"><input className="toggle-switch" type="checkbox" role="switch" aria-label="Lecture en boucle" checked={loop} onChange={e=>setLoop(e.target.checked)}/></span></label></div>


 </article></div></PreviewPerformance>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
