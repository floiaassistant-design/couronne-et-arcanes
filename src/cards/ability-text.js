// Libellés brefs dérivés des paramètres ; aucune règle ni valeur métier recopiée.
export function unitAbilitySummary(definition){
 if(!definition)return [];
 const a=definition.abilities,lines=[],scope=p=>p.scope==='all-lines'?'toutes lignes':'sa ligne';
 if(a.armor)lines.push(`Armure ${a.armor.amount}`);
 if(a.firstHitReduction)lines.push(`Premier coup : −${a.firstHitReduction.amount}`);
 if(a.guard)lines.push(`Garde ${a.guard.scope==='all-lines'?'toutes lignes':a.guard.scope==='line'?'de ligne':'positionnelle'}`);
 if(a.riposte)lines.push(`Riposte : ${a.riposte.damageMode==='effective-attack'?'ATQ':a.riposte.amount}, ${a.riposte.frequency==='invocation'?'1 fois':'1/tour'}`);
 if(a.lastStand)lines.push(`Dernier Rempart : ${a.lastStand.hp} PV, 1 fois`);
 if(a.riposteBarrier)lines.push(`Barrière après Riposte : ${a.riposteBarrier.amount}`);
 if(a.heal)lines.push(`Soin ${a.heal.amount} × ${a.heal.targets}, ${scope(a.heal)}`);
 if(a.healBarrier)lines.push(`Barrière après soin : +${a.healBarrier.amount}, max ${a.healBarrier.cap}`);
 if(a.inspire)lines.push(`Inspiration : +${a.inspire.amount} ATQ à ${a.inspire.targets} allié(s) / ${a.inspire.period} tours, ${scope(a.inspire)}`);
 if(a.arrivalInspire)lines.push(`Commandement : +${a.arrivalInspire.amount} ATQ à l'arrivée`);
 if(a.ward)lines.push(`Protection : +${a.ward.amount}`);
 if(a.guardWard)lines.push(`Cœur runique : couronne +${a.guardWard.amount}`);
 if(a.arrivalBarrier)lines.push(`Barrière alliée à l’arrivée : ${a.arrivalBarrier.amount}`);
 if(a.regeneration)lines.push(`Régénération : ${a.regeneration.amount} PV, ${a.regeneration.resolutions} tour(s)`);
 if(a.harass)lines.push(`${a.harass.period?'Cri d’effroi':'Harcèlement'} : −${a.harass.amount} ATQ, ${a.harass.attacks} attaque(s)`);
 if(a.intervention)lines.push(`Intervention : ${a.intervention.amount} dégâts, portée ${a.intervention.range}`);
 if(a.lifesteal)lines.push(`Vol de vie : ${a.lifesteal.amount}`);
 if(a.flying)lines.push('Vol');
 if(a.haste)lines.push(`Célérité ${definition.geometry.steps}`);
 if(a.charge)lines.push(`Charge +${a.charge.amount}`);
 if(a.pierce)lines.push(a.pierce.condition==='charged'?'Charge perforante':'Perforation');
 lines.push(...advancedSummary(a));
 if(a.rearShot)lines.push(`Tir arrière : ${a.rearShot.amount} dégâts`);
 for(const [key,label] of Object.entries({poison:'Poison',splash:'Impact',silence:'Silence',portal:'Portail',trapper:'Piège'}))if(a[key])lines.push(label);
 return lines;
}

// Texte de carte et fiche sont deux formats des mêmes paramètres effectifs.
export function unitCardText(d){
 const a=d.abilities,parts=[...advancedSummary(d.abilities)];
 if(a.guardWard)parts.unshift(`Cœur runique +${a.guardWard.amount}`);
 if(a.firstHitReduction)parts.push(`Premier coup −${a.firstHitReduction.amount}`);
 if(a.lastStand)parts.push(`Rempart ${a.lastStand.hp} PV`);
 if(a.intervention)parts.push(`Intervention ${a.intervention.amount}`);
 if(a.arrivalInspire)parts.push(`Commandement +${a.arrivalInspire.amount}`);
 if(a.armor)parts.push(`Armure ${a.armor.amount}`);
 if(a.guard)parts.push(a.guard.scope==='all-lines'?'Garde toutes lignes':a.guard.scope==='line'?'Garde divine':'Garde');
 if(a.heal)parts.push(`Soin ${a.heal.amount}${a.heal.targets>1?' ×'+a.heal.targets:''}${a.heal.scope==='all-lines'?' toutes lignes':''}`);
 if(a.healBarrier)parts.push(`Barrière +${a.healBarrier.amount}`);
 if(a.regeneration)parts.push(`Régénération ${a.regeneration.amount}${a.regeneration.resolutions>1?' · '+a.regeneration.resolutions+' tours':''}`);
 if(a.inspire)parts.push(`Inspiration +${a.inspire.amount} / ${a.inspire.period} tours`);
 if(a.haste)parts.push(`Célérité ${d.geometry.steps}`);
 if(a.charge)parts.push(`Charge +${a.charge.amount}`);
 if(a.pierce)parts.push(a.pierce.minMovedCells?'Perforation après '+a.pierce.minMovedCells+' cases':a.pierce.condition==='charged'?'Charge perforante':'Perforation');
 if(a.rearShot)parts.push(`Tir arrière ${a.rearShot.amount}`);
 if(a.riposteBarrier)parts.push(`Barrière ${a.riposteBarrier.amount}`);
 if(a.riposte)parts.push('Riposte'+(a.riposte.damageMode==='effective-attack'?' ATQ':' '+a.riposte.amount));
 if(a.ward)parts.push(`Protection +${a.ward.amount}`);
 if(a.arrivalBarrier)parts.push(`Barrière alliée ${a.arrivalBarrier.amount}`);
 if(a.harass)parts.push(`${a.harass.period?(a.harass.secondary?'Hurlement':'Cri d’effroi'):'Harcèlement'} −${a.harass.amount} ATQ${a.harass.attacks>1?' · '+a.harass.attacks+' attaques':''}`);
 if(a.poison)parts.push(`Poison ${a.poison.amount} · ${a.poison.resolutions} tours`);
 if(a.trapper)parts.push(`Piège ${a.trapper.damage} / ${a.trapper.period} tours${a.trapper.poison?' · Poison '+a.trapper.poison.amount:''}`);
 if(a.silence)parts.push(`Silence${a.silence.targets>1?' ×'+a.silence.targets:''}${a.silence.resolutions>1?' · '+a.silence.resolutions+' tours':' / '+a.silence.period+' tours'}`);
 if(a.portal)parts.push(`Portail / ${a.portal.period} tours`);
 if(a.splash&&!a.splash.targets)parts.push(`Impact ${a.splash.amount}`);
 if(a.lifesteal)parts.push(`Vol de vie ${a.lifesteal.amount}`);
 if(a.flying)parts.push('Vol');
 if(d.geometry.range>1)parts.unshift(`Portée ${d.geometry.range}`);
 return parts.slice(0,3).join(' · ')||'Corps à corps';
}

export function unitAbilityDetails(d){
 const a=d.abilities,lines=[],scope=p=>p.scope==='all-lines'?'toutes les lignes':'sa ligne';
 if(a.ranged?.clearLine)lines.push(a.ranged.overAllies
  ?'Tire par-dessus ses alliés. Le premier ennemi à portée sur sa ligne reçoit le tir.'
  :'Tire sur sa ligne. La première unité vivante rencontrée arrête le tir.');
 if(a.flightWake)lines.push(`${a.flightWake.strike?'Vents du Zénith':'Sillage ascendant'} : après avoir franchi un allié grâce à Vol, cet allié peut avancer de ${a.flightWake.cells} case libre supplémentaire lors de son prochain déplacement normal, jusqu’à la fin de son prochain tour. Sans cumul ; au plus une activation tous les ${a.flightWake.period} tours.${a.flightWake.strike?' S’il utilise ce pas et attaque dans la même action, cette frappe gagne +'+a.flightWake.strike+' ATQ.':''}`);
 if(a.flightHeal)lines.push(`${a.flightHeal.selfHeal?'Ascension secourable':'Soin de passage'} : en franchissant un allié blessé grâce à Vol, lui rend jusqu’à ${a.flightHeal.amount} PV. Au plus une fois tous les ${a.flightHeal.period} tours. Son soin habituel après les attaques est conservé.${a.flightHeal.selfHeal?' Si l’allié récupère réellement des PV, le Séraphin se soigne de '+a.flightHeal.selfHeal+' PV au plus.':''}`);
 if(a.spectralRetreat)lines.push(`${a.spectralRetreat.cells>1?'Fuite lumineuse':'Repli spectral'} : après une attaque normale touchant une unité ennemie qui survit, recule jusqu’à ${a.spectralRetreat.cells} case${a.spectralRetreat.cells>1?'s libres':' libre'} vers sa propre couronne sur sa ligne, au plus une fois tous les ${a.spectralRetreat.period} tours. Une frappe entièrement absorbée compte ; aucun repli sur une couronne, un sort ou une Riposte, ni après la mort du Feu follet. Aucune attaque supplémentaire.`);
 if(a.stillOmen)lines.push(`${stillOmenName(a.stillOmen)} : après une attaque normale retirant au moins 1 PV à un ennemi survivant, place un présage, au plus une fois tous les ${a.stillOmen.period} tours. Si la cible reste sans déplacement réel pendant le tour de combat suivant complet, elle subit ${a.stillOmen.amount} dégâts bruts en fin de tour, protections normales. Tout déplacement pendant ce tour annule le présage, même avec retour à la case initiale ; l’immobilisation seule ne l’annule pas. Une cible par Voyante, sans cumul ni attaque supplémentaire ; la marque disparaît après résolution ou mort de la cible.${a.stillOmen.barrier?' Si ce présage retire effectivement des PV, la Voyante encore vivante reçoit une barrière de '+a.stillOmen.barrier.amount+', plafonnée à '+a.stillOmen.barrier.cap+' pour cet effet.':''}`);
 if(a.retreatStrike)lines.push(`Éclat persistant : après un repli réussi, la prochaine attaque normale gagne +${a.retreatStrike.amount} dégâts bruts avec les protections normales, au plus tard jusqu’à la fin du deuxième tour suivant. Bonus consommé par cette attaque ou expiré, sans cumul ; aucun gain après un repli bloqué, aucune Riposte renforcée ni attaque supplémentaire.`);
 if(a.guardPrism)lines.push(`Prisme inhibiteur : après une interception réelle de sa couronne à laquelle la Sentinelle survit, l’attaquant reçoit −${a.guardPrism.amount} ATQ pour sa prochaine attaque d’unité, Riposte comprise, minimum ${a.guardPrism.minimum}. Expire à la fin du deuxième tour suivant ; au plus une activation tous les ${a.guardPrism.period} tours, sans cumul. Un coup reçu qui n’aurait pas atteint la couronne sans elle ne compte pas. Le plus fort malus actif s’applique, sans addition à Harcèlement. Aucun effet si la Sentinelle meurt ou est sous Silence.`);
 if(a.splashKnockback)lines.push(`${a.splashKnockback.cells>1?'Tempête des Hauts Cieux':'Souffle des Sept Vents'} : si l’Impact de zone retire au moins 1 PV à sa cible secondaire qui survit, la repousse jusqu’à ${a.splashKnockback.cells} case${a.splashKnockback.cells>1?'s libres':' libre'} vers sa couronne sur la même ligne, sans traverser d’unité. Au plus une activation tous les ${a.splashKnockback.period} tours ; protections et pièges habituels, aucun quota consommé si le recul échoue, aucune attaque supplémentaire.`);
 if(a.splashHealingPenalty)lines.push(`${a.splashHealingPenalty.amount>2?'Résonance majeure':'Résonance perturbatrice'} : si l’Impact retire au moins 1 PV à sa cible secondaire et qu’elle survit, son prochain soin restaure ${a.splashHealingPenalty.amount} PV de moins, minimum 0. Expire à la fin du tour suivant. Sans cumul, au plus une activation tous les ${a.splashHealingPenalty.period} tours.`);
 if(a.splashArc)lines.push(`${a.splashArc.amount>2?'Foudre transversale':'Arc transversal'} : si l’Impact retire au moins 1 PV à sa cible secondaire et qu’elle survit, frappe un autre ennemi dans la même colonne sur une ligne voisine. Priorité à la ligne au-dessus. ${a.splashArc.amount} dégâts bruts, protections normales, au plus une activation tous les ${a.splashArc.period} tours. L’éclair s’arrête sur cette troisième cible.`);
 if(a.retaliatoryOmen)lines.push(`${retaliatoryOmenName(a.retaliatoryOmen)} : après une attaque normale blessant un ennemi survivant, le marque. Il subit ${a.retaliatoryOmen.amount} dégâts bruts après sa prochaine attaque normale, protections habituelles. Le présage expire à la fin du deuxième tour suivant et peut être posé tous les ${a.retaliatoryOmen.period} tours. Une cible par Oracle.`);
 if(a.chargeAdvance)lines.push(`${a.chargeAdvance.strike?'Conquête céleste':'Percée du Zénith'} : après avoir éliminé un ennemi grâce à une attaque avec Charge, avance de ${a.chargeAdvance.cells} case dans son emplacement si la case est accessible. Au plus une fois tous les ${a.chargeAdvance.period} tours. Le déplacement ne donne aucune attaque supplémentaire.${a.chargeAdvance.strike?' Après une Percée réussie, la prochaine attaque normale gagne +'+a.chargeAdvance.strike.amount+' dégâts bruts avec les protections normales. Bonus sans cumul, consommé par l’attaque ou expirant à la fin du deuxième tour suivant.':''}`);
 if(a.portalEcho)lines.push(`${portalEchoName(a.portalEcho)} : après Portail, si le Marcheur ne trouve pas de cible sur sa nouvelle ligne, son attaque normale peut atteindre le premier ennemi à ${a.portalEcho.range} case${a.portalEcho.range>1?'s au plus':''} devant son ancienne position. L’effet est consommé à la frappe ou expire à la fin du tour suivant.`);
 if(a.portal)lines.push(`Portail : avant son déplacement normal, change de ligne à la même colonne libre et autorisée si le moteur juge le gain suffisant. Au plus une fois tous les ${a.portal.period} tours ; aucune arrivée devant la couronne adverse. Ne donne ni attaque ni déplacement supplémentaire.`);
 if(a.armor)lines.push(`Armure ${a.armor.amount} : réduit les dégâts, minimum ${a.armor.minimumDamage}.`);
 if(a.firstHitReduction)lines.push(`Premier coup reçu : −${a.firstHitReduction.amount} dégâts, une fois par invocation.`);
 if(a.guard)lines.push(`Garde : protège sa couronne ${a.guard.scope==='all-lines'?'depuis toutes les lignes':a.guard.scope==='line'?'depuis toute sa ligne, même dépassé':'sur sa ligne, entre l’attaquant et la couronne'} ; ${a.guard.maxPerAttack} gardien par frappe, tant qu’il vit.`);
 if(a.riposte)lines.push(`Riposte au contact après survie : ${a.riposte.damageMode==='effective-attack'?'ATQ effective, bonus compris, sans Charge':a.riposte.amount+' dégâts'}, ${a.riposte.frequency==='invocation'?'une fois par invocation':'au plus une fois par tour'}.`);
 if(a.lastStand)lines.push(`Dernier Rempart : survit au premier coup mortel avec ${a.lastStand.hp} PV au plus, sans dépasser ses PV maximum ; une fois par invocation.`);
 if(a.riposteBarrier)lines.push(`Après une Riposte autorisée : barrière personnelle +${a.riposteBarrier.amount}, plafond ${a.riposteBarrier.cap} pour cet effet.`);
 if(a.heal)lines.push(`Après les attaques : soigne ${a.heal.amount} PV à ${a.heal.targets>1?'jusqu’à '+a.heal.targets+' alliés blessés distincts, priorité aux plus blessés proportionnellement':'l’allié le plus blessé proportionnellement'} sur ${scope(a.heal)}, elle-même incluse.`);
 if(a.healBarrier)lines.push(`Après un soin effectif : barrière +${a.healBarrier.amount} à la cible, plafond ${a.healBarrier.cap} pour cet effet.`);
 if(a.regeneration)lines.push(`Après un soin effectif : Régénération ${a.regeneration.amount} PV à la même cible ${a.regeneration.resolutions===1?'à la fin de son prochain tour de combat':'à la fin de ses '+a.regeneration.resolutions+' prochains tours de combat'}, si elle vit et reste blessée. Sans cumul ; une nouvelle application rafraîchit l’effet.`);
 if(a.inspire)lines.push(`Tous les ${a.inspire.period} tours : +${a.inspire.amount} ATQ à ${a.inspire.targets} autre${a.inspire.targets>1?'s':''} allié${a.inspire.targets>1?'s':''} de ${scope(a.inspire)}, ATQ plafonnée à ${a.inspire.cap}.`);
 if(a.arrivalInspire)lines.push(`À l’arrivée : +${a.arrivalInspire.amount} ATQ au premier autre allié de sa ligne, maximum ${a.arrivalInspire.cap}.`);
 if(a.ward)lines.push(`À l’arrivée : +${a.ward.amount} bouclier à sa couronne, plafond ${a.ward.cap}.`);
 if(a.strikeWard)lines.push(`${strikeWardName(a.strikeWard)} : si son attaque normale ${a.strikeWard.requiresKill?'élimine une unité ennemie':'retire au moins 1 PV à une unité ennemie'}, +${a.strikeWard.amount} bouclier à sa couronne, plafond ${a.strikeWard.cap}. Au plus une fois tous les ${a.strikeWard.period} tours ; aucun gain par sort, poison, Riposte, dégâts secondaires ou après sa mort.${a.strikeWard.overflowBarrier?' Le surplus de restauration devient une barrière personnelle, plafond '+a.strikeWard.overflowBarrier.cap+' pour cet effet, sans cumul.':''}`);
 if(a.knockback)lines.push(`Coup de masse : après une attaque normale au contact retirant des PV à une unité ennemie survivante, la repousse de ${a.knockback.cells} case vers sa couronne si la case est libre et dans le plateau. Au plus une fois tous les ${a.knockback.period} tours, après les réactions de contact. Aucun recul sans perte de PV, sous Silence ou après la mort du Marteau ; aucune attaque supplémentaire.${a.knockback.follow?' Brèche ouverte : après un recul réussi, avance dans la case libérée, avec déclenchement normal des pièges.':''}${a.knockback.blockedDamage?' Fracas inexorable : si la destination est occupée ou hors plateau, inflige plutôt '+a.knockback.blockedDamage+' dégâts bruts avec protections normales, sans déplacement. Recul et Fracas partagent la même cadence.':''}`);
 if(a.barrierDrill)lines.push(`Foreuse ${a.barrierDrill.amount>2?'runique':'d’acier'} : avant les dégâts d'une attaque normale contre une unité ennemie, détruit jusqu'à ${a.barrierDrill.amount} points de sa barrière personnelle ; l'attaque utilise ensuite les protections restantes. Au plus une fois tous les ${a.barrierDrill.period} tours, seulement si une barrière est présente. Aucun dégât supplémentaire aux PV, effet de sort, de poison ou de Riposte.${a.barrierDrill.breakBarrier?' Récupération runique : si la Foreuse retire entièrement cette barrière, barrière personnelle +'+a.barrierDrill.breakBarrier.amount+', plafond '+a.barrierDrill.breakBarrier.cap+' pour cet effet. Aucun gain si seule l’attaque normale termine la barrière.':''}`);
 if(a.scoria)lines.push(`${a.scoria.amount>2?'Fournaise blindée':'Cuirasse de scories'} : après ${a.scoria.hits} attaques directes d’unités ennemies retirant chacune des PV et auxquelles il survit, gagne une barrière personnelle de ${a.scoria.amount}, plafond ${a.scoria.cap} pour cet effet. Compteur remis à zéro après activation, au plus une fois tous les ${a.scoria.period} tours. Les coups éligibles pendant la cadence restent comptés ; activation à la prochaine blessure éligible après disponibilité. Silence bloque le comptage ; aucun gain par sort, poison ou dégât secondaire.`);
 if(a.fracture)lines.push(`${a.fracture.primary?'Démolition totale':'Charge fissurante'} : ${a.fracture.primary?'chaque cible principale ou secondaire blessée':'la cible secondaire blessée par Impact de zone'} reçoit −${a.fracture.amount} Armure pour la prochaine attaque directe d’une unité ennemie subie, au plus tard à la fin du tour suivant. Aucun cumul ni Armure effective sous 0 ; pas de malus sans perte de PV. Les dégâts secondaires et les sorts ne consomment pas ce malus.`);
 if(a.calibration)lines.push(`${a.calibration.barrier?'Calibrage suprême':'Calibrage de précision'} : l’unique allié effectivement renforcé par Inspiration ignore jusqu’à ${a.calibration.ignoreArmor} Armure à sa prochaine attaque contre une unité ennemie, Riposte comprise, au plus tard à la fin du tour suivant. Pas de cumul ni d’attaque supplémentaire ; aucun effet sur une couronne.${a.calibration.barrier?' Si cette attaque retire des PV, l’attaquant vivant reçoit une barrière personnelle de '+a.calibration.barrier.amount+', plafond '+a.calibration.barrier.cap+' pour cet effet.':''}`);
 if(a.inspireArmor)lines.push(`${a.inspireArmor.amount>1?'Blindage renforcé':'Blindage provisoire'} : l’unique allié effectivement renforcé par Inspiration gagne +${a.inspireArmor.amount} Armure pour la prochaine attaque directe d’une unité ennemie subie, au plus tard à la fin du tour suivant. Sans cumul ; Perforation ignore aussi ce bonus. Aucun bonus sans gain d’ATQ effectif, ni consommation par sort ou dégât secondaire.`);
 if(a.spotting)lines.push(`${a.spotting.attacks>1?'Barrage coordonné':'Obus de repérage'} : après son tir normal retirant des PV à une unité ennemie survivante, la marque. ${a.spotting.attacks>1?'Les '+a.spotting.attacks+' prochaines attaques':'La prochaine attaque'} d’une autre unité alliée contre cette cible gagne +${a.spotting.amount} dégâts bruts avant protections et consomme une utilisation. Le Canon ne profite pas de sa propre marque. Expire à la fin du deuxième tour suivant ; au plus un marquage tous les ${a.spotting.period} tours. Une seule marque par Canon et par cible ; une nouvelle marque remplace l’ancienne, sans cumul.`);
 if(a.catalysis)lines.push(`${a.catalysis.amount>2?'Combustion totale':'Catalyse des braises'} : après une attaque normale contre une unité encore vivante qui portait déjà son propre poison avant la frappe, consomme ce poison et inflige ${a.catalysis.amount} dégâts bruts supplémentaires, avec protections normales. Au plus une fois tous les ${a.catalysis.period} tours. Le poison consommé n’est pas réappliqué par cette attaque ; sans détonation, le Poison normal est appliqué ou renouvelé. Aucun poison d’une autre invocation consommé, ni attaque ou chaîne supplémentaire.`);
 if(a.arrivalBarrier)lines.push(`À l’arrivée : barrière ${a.arrivalBarrier.amount} à un autre allié de sa ligne, priorité au plus blessé proportionnellement. Plafond ${a.arrivalBarrier.cap} pour cet effet, sans cumul ; aucune autre cible ni effet sans allié.`);
 if(a.harass)lines.push(`Après une attaque sur une unité ennemie vivante : ${a.harass.period?'Cri d’effroi':'Harcèlement'} −${a.harass.amount} ATQ sur ${a.harass.attacks===1?'sa prochaine attaque d’unité':'ses '+a.harass.attacks+' prochaines attaques d’unité'}, Riposte comprise ; minimum ${a.harass.minimum||0}, aucun effet sur les sorts. ${a.harass.period?'Au plus une fois tous les '+a.harass.period+' tours ; seule la réduction la plus forte persiste.':'Les applications renouvellent le malus sans cumul.'}${a.harass.secondary?' Un autre ennemi à '+a.harass.secondary.range+' case au plus de la cible sur la même ligne : −'+a.harass.secondary.amount+' ATQ pour sa prochaine attaque.':''}`);
 if(a.intervention)lines.push(`À l’arrivée : ${a.intervention.amount} dégâts au premier ennemi devant, même ligne, jusqu’à ${a.intervention.range} cases ; protections normales, une seule frappe d’arrivée.`);
 if(a.lifesteal)lines.push(`À chaque attaque effectuée : rend ${a.lifesteal.amount} PV à sa couronne, même si la frappe est absorbée, sans dépasser ses PV maximum.`);
 if(a.deathStrike)lines.push(`Fracas d’os : à sa destruction par une attaque directe d’une unité ennemie sur sa ligne à ${a.deathStrike.range} case(s) au plus, inflige ${a.deathStrike.amount} dégâts bruts à cet attaquant encore vivant, protections normales${a.deathStrike.entangle?' puis Entrave à l’attaquant survivant':''}. Une fois par invocation, sans résurrection, sort, poison ni réaction en chaîne.`);
 if(a.devour)lines.push(`Dévoration : chaque unité éliminée par son attaque directe lui rend jusqu’à ${a.devour.heal} PV sans dépasser son maximum${a.devour.attack?', et +'+a.devour.attack+' ATQ pour cette invocation, cumul limité à +'+a.devour.cap:''}. Aucun gain sans élimination ni après sa propre mort.`);
 if(a.execution)lines.push(`Exécution : +${a.execution.amount} ATQ pour cette attaque seulement si l’unité ciblée possède au plus la moitié de ses PV maximum immédiatement avant la frappe${a.execution.killHaste?' ; si cette Exécution élimine la cible, Célérité '+a.execution.killHaste+' pour son prochain tour seulement':''}. Perforation conservée ; aucune attaque supplémentaire.`);
 if(a.strikeHeal)lines.push(`Sang partagé : après une attaque sur une unité lui retirant réellement au moins 1 PV, soin personnel ${a.strikeHeal.amount}, sans dépasser ses PV maximum, au plus une fois par tour. Aucun soin personnel sur barrière seule ni couronne.`);
 if(a.traverseAlly)lines.push(`Traverse au plus ${a.traverseAlly.max} allié pendant son déplacement, arrivée libre et distance totale limitée à ${d.geometry.steps} cases. Ne traverse pas les ennemis et ne change pas de ligne.`);
 if(a.splash)lines.push(`Impact de zone : ${a.splash.amount} dégâts bruts à ${a.splash.targets||1} ennemi(s) supplémentaire(s) au plus, immédiatement derrière la cible précédente et sans case vide, dans le sens de l'attaque sur la même ligne. Protections normales, aucune frappe vers l'arrière, aucune attaque supplémentaire.`);
 if(a.guardWard)lines.push(`Cœur runique : après interception d’une attaque visant sa couronne et survie, +${a.guardWard.amount} bouclier à sa couronne, plafond ${a.guardWard.cap}, au plus une fois par tour pour ce Golem. Un coup direct reçu loin de la couronne ou devant une autre unité ne compte pas ; l’attaque doit pouvoir atteindre la couronne sans le Golem. Aucun gain à sa destruction ou sous Silence ; aucune limite ajoutée aux interceptions.`);
 if(a.funeralWatch)lines.push(`Veille funéraire : lorsqu’une autre unité alliée meurt sur sa ligne, si le Veilleur vit et n’est pas silencieux, barrière personnelle ${a.funeralWatch.amount}, plafond ${a.funeralWatch.cap} pour cet effet. Au plus une fois par tour, sans cumul ni double déclenchement.`);
 if(a.flying)lines.push('Vol : franchit un allié si la case d’arrivée est libre.');
 if(a.charge)lines.push(`Charge : +${a.charge.amount} ATQ après déplacement avant la frappe.`);
 if(a.pierce)lines.push(`Perforation : ignore l’armure de la première cible${a.pierce.minMovedCells?' seulement après au moins '+a.pierce.minMovedCells+' cases parcourues ce tour':a.pierce.condition==='charged'?' seulement après déplacement avec Charge':''}, autres protections conservées.`);
 if(a.rearShot)lines.push(`Tir arrière : ${a.rearShot.amount} dégâts à l’ennemi immédiatement derrière la première cible, même ligne ; protections normales.`);
 if(a.poison)lines.push(`Après une attaque sur une unité : Poison ${a.poison.amount} dégât par tour pendant ${a.poison.resolutions} tours ; une nouvelle application renouvelle la durée.`);
 if(a.trapper)lines.push(`Tous les ${a.trapper.period} tours : arme si possible la case libre éligible juste devant. Piège visible pendant ${a.trapper.resolutions} tours au plus ; ${a.trapper.damage} dégât${a.trapper.damage>1?'s':''} brut${a.trapper.damage>1?'s':''} avant protections, déplacement et attaque bloqués pour le tour du déclenchement.`);
 if(a.trapper?.poison)lines.push(`Si la victime du piège survit : Poison ${a.trapper.poison.amount} pendant ses ${a.trapper.poison.resolutions} prochains tours de combat, sans dégât de poison immédiat ni cumul.`);
 if(a.silence)lines.push(`Avant son déplacement : réduit au silence certaines capacités ${a.silence.targets>1?'de jusqu’à '+a.silence.targets+' ennemis distincts éligibles':'d’un ennemi'} de sa ligne pendant ${a.silence.resolutions} tour${a.silence.resolutions>1?'s':''}, au plus une fois tous les ${a.silence.period} tours. Attaques normales et traits passifs conservés.`);
 if(a.entangle)lines.push(`Entrave : après une attaque touchant une unité ennemie survivante, empêche seulement son prochain déplacement. ${a.entangle.frequency==='invocation'?'Une fois par invocation.':'Au plus une fois tous les '+a.entangle.period+' tours, durée rafraîchie sans cumul.'} La cible peut attaquer.`);
 if(a.chargeBarrier)lines.push(`Après une attaque chargée ${a.chargeBarrier.requiresKill?'éliminant une unité ennemie':'sur une unité'} : barrière personnelle ${a.chargeBarrier.amount}${a.chargeBarrier.allies?' et barrière '+a.chargeBarrier.amount+' à un autre allié de sa ligne, priorité au plus blessé proportionnellement':''}. Plafond ${a.chargeBarrier.cap} par cible pour cet effet ; aucun gain sans déplacement ni contre la couronne seule.${a.chargeBarrier.frequency?' Au plus une fois par tour.':''}`);
 if(a.contagion)lines.push(`Contagion : ${a.contagion.trigger==='poison-death'?'lorsqu’un ennemi meurt à cause de ce poison':'au premier décès d’un ennemi portant encore son poison'}, transmet Poison ${a.contagion.amount} pendant ${a.contagion.resolutions} tours à l’ennemi vivant le plus proche sur la même ligne${a.contagion.maxDistance?', à '+a.contagion.maxDistance+' cases au plus':''}. ${a.contagion.frequency==='victim'?'Une fois par victime':'Une fois par invocation'}, sans chaîne ; reste attachée au poison si sa source disparaît.`);
 if(a.deathWard)lines.push(`À sa destruction en combat : +${a.deathWard.amount} bouclier à sa couronne, plafond ${a.deathWard.cap}, une fois par invocation. Aucun effet en quittant simplement le plateau.`);
 if(a.fury)lines.push(`Fureur : après perte effective de PV par attaque ennemie, si elle survit, sa prochaine attaque gagne +${a.fury.amount} ATQ. Sans cumul, consommée à l’attaque ; peut être réactivée ensuite.`);
 if(a.furyBarrier)lines.push(`Si son attaque renforcée par Fureur détruit une unité ennemie : barrière ${a.furyBarrier.amount}, plafond ${a.furyBarrier.cap}, au plus une fois par tour.`);
 if(a.purify)lines.push(`Après un soin restaurant effectivement des PV : retire tout le poison${a.purify.movement?' et l’Entrave empêchant le prochain déplacement':''} de cette seule cible. Aucun retrait sans soin effectif.`);
 return lines;
}

function strikeWardName(p){return p.overflowBarrier?'Forge infatigable':p.requiresKill?'Ferraille récupérée':'Recyclage actif';}
export const retaliatoryOmenName=omen=>omen?.amount>2?'Sentence des étoiles':'Présage rétributif';

const stillOmenName=omen=>omen.barrier?'Constellation captive':omen.amount>2?'Destin scellé':'Étoile immobile';
export const portalEchoName=echo=>echo?.range>1?'Faille prolongée':'Écho dimensionnel';

function advancedSummary(a){
 const parts=[];
 if(a.flightWake)parts.push(`Sillage : déplacement +${a.flightWake.cells}${a.flightWake.strike?' · Frappe +'+a.flightWake.strike+' ATQ':''}`);
 if(a.flightHeal)parts.push(`Soin de passage ${a.flightHeal.amount}${a.flightHeal.selfHeal?' · Auto-soin '+a.flightHeal.selfHeal:''}`);
 if(a.spectralRetreat)parts.push(a.spectralRetreat.cells>1?`Fuite : recul jusqu’à ${a.spectralRetreat.cells}`:`Repli spectral : recul ${a.spectralRetreat.cells}`);
 if(a.stillOmen)parts.push(`${stillOmenName(a.stillOmen)} : présage ${a.stillOmen.amount}${a.stillOmen.barrier?' · Barrière '+a.stillOmen.barrier.amount:''}`);
 if(a.retreatStrike)parts.push(`Éclat : prochaine attaque +${a.retreatStrike.amount}`);
 if(a.guardPrism)parts.push(`Prisme : −${a.guardPrism.amount} ATQ`);
 if(a.splashKnockback)parts.push(`Impact : recul secondaire ${a.splashKnockback.cells}`);
 if(a.splashHealingPenalty)parts.push(`Résonance : prochain soin −${a.splashHealingPenalty.amount}`);
 if(a.splashArc)parts.push(`${a.splashArc.amount>2?'Foudre transversale':'Arc transversal'} ${a.splashArc.amount}`);
 if(a.retaliatoryOmen)parts.push(`${a.retaliatoryOmen.amount>2?'Sentence':'Présage'} : ${a.retaliatoryOmen.amount} après attaque ennemie`);
 if(a.chargeAdvance)parts.push(a.chargeAdvance.strike?`Percée · Prochaine attaque +${a.chargeAdvance.strike.amount}`:`Charge : avance ${a.chargeAdvance.cells} après élimination`);
 if(a.portalEcho)parts.push(`${portalEchoName(a.portalEcho)} : portée ${a.portalEcho.range}`);
 if(a.knockback)parts.push(a.knockback.blockedDamage?`Recul ou Fracas +${a.knockback.blockedDamage}`:a.knockback.follow?'Recul · Avancée':`Coup de masse : recul ${a.knockback.cells}`);
 if(a.strikeWard)parts.push(`${strikeWardName(a.strikeWard)} · Couronne +${a.strikeWard.amount}`);
 if(a.barrierDrill)parts.push(`Foreuse : barrière −${a.barrierDrill.amount}${a.barrierDrill.breakBarrier?' · Barrière +'+a.barrierDrill.breakBarrier.amount+' si brisée':''}`);
 if(a.scoria)parts.push(`${a.scoria.amount>2?'Fournaise':'Cuirasse'} : barrière +${a.scoria.amount} après ${a.scoria.hits} coups`);
 if(a.fracture)parts.push(`${a.fracture.primary?'Démolition':'Impact'} : −${a.fracture.amount} Armure temporaire`);
 if(a.calibration)parts.push(`Calibrage : ignore Armure ${a.calibration.ignoreArmor}${a.calibration.barrier?' · Barrière +'+a.calibration.barrier.amount:''}`);
 if(a.inspireArmor)parts.push(`Inspiration · Armure +${a.inspireArmor.amount} temporaire`);
 if(a.spotting)parts.push(`Repérage : ${a.spotting.attacks} attaque(s) alliée(s) +${a.spotting.amount}`);
 if(a.catalysis)parts.push(`${a.catalysis.amount>2?'Combustion':'Catalyse'} +${a.catalysis.amount} · consomme Poison`);
 if(a.deathStrike)parts.push(`Fracas ${a.deathStrike.amount}${a.deathStrike.entangle?' · Entrave':''}`);
 if(a.devour)parts.push(`Dévoration ${a.devour.heal}${a.devour.attack?' · +'+a.devour.attack+' ATQ (max +'+a.devour.cap+')':''}`);
 if(a.execution)parts.push(`Exécution +${a.execution.amount}${a.execution.killHaste?' · Célérité après élimination':''}`);
 if(a.strikeHeal)parts.push(`Sang partagé · Soin personnel ${a.strikeHeal.amount}`);
 if(a.splash?.targets)parts.push(`Onde ${a.splash.amount} ×${a.splash.targets}`);
 if(a.traverseAlly)parts.push('Traversée alliée');
 if(a.funeralWatch)parts.push(`Veille funéraire · Barrière ${a.funeralWatch.amount}`);
 if(a.entangle)parts.push(`Entrave ${a.entangle.frequency==='invocation'?'1 fois':'/ '+a.entangle.period+' tours'}`);
 if(a.chargeBarrier)parts.push(`Barrière après Charge ${a.chargeBarrier.amount}${a.chargeBarrier.allies?' + allié':''}`);
 if(a.contagion)parts.push(`Contagion ${a.contagion.amount} · ${a.contagion.resolutions} tours`);
 if(a.deathWard)parts.push(`Dernière lumière +${a.deathWard.amount}`);
 if(a.fury)parts.push(`Fureur +${a.fury.amount}${a.furyBarrier?' · Barrière '+a.furyBarrier.amount+' si élimination':''}`);
 if(a.purify)parts.push(`Purification${a.purify.movement?' et Entrave':''}`);
 return parts;
}
