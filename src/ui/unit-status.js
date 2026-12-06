// Repères du plateau et fiche lisent les mêmes états, avec leurs valeurs réelles.
import {silenced} from '../engine/battle-control.js';
import {esc} from './markup.js';

const turns=n=>`${n} tour${n===1?'':'s'}`;

export function unitStatuses(u,round){
 const silence=silenced({round},u)?u.silenceUntil-round+1:0;
 const rally=u.rallyUntil>=round?u.rallyUntil-round+1:0;
 return [
  u.barrier>0&&{id:'barrier',icon:'⬡',value:u.barrier,label:`Barrière ${u.barrier}`},
  u.stun>0&&{id:'stun',icon:'❄',value:u.stun,label:`Immobilisation ${u.stun}`},
  silence&&{id:'silence',icon:'⊘',value:silence,label:`Silence : capacités déclenchées suspendues, ${turns(silence)}`},
  u.poisonTurns>0&&{id:'poison',icon:'☠',value:u.poisonTurns,label:`Poison ${turns(u.poisonTurns)}`},
  rally&&{id:'rally',icon:'⚑',value:rally,label:`Ralliement +1 ATQ, ${turns(rally)}`},
  u.attackPenalty&&{id:'penalty',icon:'↓',value:u.attackPenalty.amount,label:`Harcèlement −${u.attackPenalty.amount} ATQ · Attaques restantes ${u.attackPenalty.remaining}`},
  u.regeneration&&{id:'regeneration',icon:'✚',value:u.regeneration.amount,label:`Régénération : ${u.regeneration.amount} PV au prochain tour · Effets restants ${u.regeneration.remaining}`},
  u.movementRoot&&{id:'root',icon:'⌁',label:'Entrave : déplacement bloqué'},
  u.fury&&{id:'fury',icon:'✦',value:u.fury,label:`Fureur +${u.fury}`}
 ].filter(Boolean);
}

export function unitStatusMarks(statuses){
 const ward=statuses.find(s=>s.id==='barrier');
 const runes=statuses.filter(s=>s.id!=='barrier'&&s.id!=='rally');
 if(!ward&&!runes.length)return '';
 const marks=runes.slice(0,2).map(({id,icon,value})=>`<span data-effect="${id}"><span class="status-symbol">${esc(icon)}</span>${value==null?'':esc(value)}</span>`).join('');
 const more=runes.length>2?`<span class="status-more">+${runes.length-2}</span>`:'';
 return `<span class="combat-statuses" aria-hidden="true">${ward?`<span class="card-ward" data-effect="barrier"><b>${esc(ward.value)}</b></span>`:''}${marks?`<span class="card-runes">${marks}${more}</span>`:''}</span>`;
}
