// Standorte im Jahreslauf. d(m) = [Tiefe von, bis, belegt?]; m = 1..12. belegt: aus Untersuchung oder Fachstelle, sonst Erfahrungswert.
const LAZ=['Fischereiforschungsstelle Langenargen, Fischarteninventar','https://lazbw-neu.landwirtschaft-bw.de/site/pbs-bw-new/get/documents/MLR.LEL/PB5Documents/lazbw_2024/lazbw_ffs/Fischereibiologie/Allgemeine%20Biologie/Bodensee-Fischarteninventar.pdf?attachment=true'],
 IBK=['IBKF, Fische des Bodensees','https://ibkf.org/fische-des-bodensees-2/'],
 SEE=['SeeWandel-Befischung, Sept./Okt. 2019','https://www.ibkf.org/wp-content/uploads/2021/08/SeeWandel_Projekt_L12_Bericht-fuer-die-IBKF_07.07.2021.pdf'],
 TEL=['Peilsender-Studie 1987 (3 Fische)','https://www.zobodat.at/pdf/Oesterreichs-Fischerei_40_0295-0302.pdf'],
 HYD=['Seeforellen-Bericht 2014 für die IBKF','https://www.hydra-institute.com/images/Publikationen/2014_Seeforelle_Kurzbericht.pdf'];
const inM=(m,...a)=>a.includes(m);
const ORTE=[
 {id:'karpfen',ids:['karpfen','schleie'],n:'Karpfen, Schleie',k:'Karpfen',z:0,typ:'Bleiben am Ufer',lz:[],
  d:m=>inM(m,11,12,1,2,3)?[3,8]:[1,5],
  w:()=>'Flache, bewachsene Bereiche mit weichem Grund. Schleien wurden vor allem an Zuläufen gefunden, Karpfen im Schilf und an Zu- und Ausläufen.',q:[IBK,SEE]},
 {id:'aal',ids:['aal','wels'],n:'Aal, Wels',k:'Aal, Wels',z:0,typ:'Tagsüber versteckt, nachts unterwegs',lz:[],
  d:m=>inM(m,11,12,1,2,3)?[5,12]:[2,8],
  w:()=>'Aale an Kies, Blockwurf, Zuläufen und in Häfen. Welse liegen tagsüber unter Wurzeln, im Schilf oder im Kraut und ziehen nachts zum Fressen los.',q:[IBK,SEE]},
 {id:'hecht',ids:['hecht'],n:'Hecht',k:'Hecht',z:0,typ:'Lauert am Platz, manche ziehen ins Freiwasser',lz:[3,4],
  d:m=>inM(m,3,4)?[0,3]:inM(m,12,1,2)?[8,20]:[2,12],
  w:m=>(inM(m,3,4)?'Laichzeit im flachen Uferbereich. ':'Steht in flachen Uferzonen und an der Haldenkante und wartet auf Barsch und Rotauge. ')+'Einzelne Hechte jagen draußen im Freiwasser Felchen.',q:[LAZ,IBK]},
 {id:'barsch',ids:['barsch'],n:'Barsch (Kretzer)',k:'Barsch',z:1,typ:'Zieht im Jahreslauf zwischen flach und tief',lz:[5],
  d:m=>inM(m,9,10)?[2,35,1]:inM(m,5,6,7,8)?[2,12]:m===4?[5,15]:[15,35],
  w:m=>inM(m,9,10)?'Im Herbst 2019 mit Abstand der häufigste Fisch in den Netzen am Grund, vor allem in flachen Bereichen bis etwa 35 m.':m===5?'Laicht im Mai im Flachwasser über kiesigem Grund.':inM(m,6,7,8)?'In der warmen Zeit vorwiegend im Flachwasser der Uferregion.':'Zieht sich in der kalten Zeit in größere Tiefen zurück.',q:[SEE,IBK,LAZ]},
 {id:'truesche',ids:[],n:'Trüsche',k:'Trüsche',z:1,typ:'Bleibt tief am Grund',lz:[1,2,3],
  d:m=>[12,50,inM(m,9,10)],
  w:m=>(inM(m,1,2,3)?'Laichzeit: Sammelt sich jetzt in größeren Trupps im tiefen Wasser. ':'Am Grund, meist zwischen 12 und 50 m. ')+'Einzelne Fische wurden noch in 250 m gefunden.',q:[SEE,IBK]},
 {id:'saibling',ids:['saibling'],n:'Seesaibling (Rötel)',k:'Saibling',z:1,typ:'Bleibt im kalten Tiefenwasser',lz:[11],
  d:()=>[30,80,1],
  w:m=>(m===11?'Laicht jetzt in größerer Tiefe über Kiesgrund. ':'Bevorzugt das ganze Jahr kaltes Tiefenwasser. ')+'Am häufigsten ist er im Überlinger See, vor Lindau also seltener.',q:[LAZ,IBK]},
 {id:'felchen',ids:['felchen'],n:'Felchen',k:'Felchen',z:2,typ:'Zieht im Freiwasser umher',lz:[12],
  d:m=>inM(m,9,10)?[20,50,1]:inM(m,5,6,7,8)?[10,25]:[20,60],
  w:m=>m===12?'Laichzeit: Blaufelchen in großen Schwärmen im Freiwasser, Gangfische in Ufernähe.':inM(m,9,10)?'Im Herbst 2019 im Freiwasser meist zwischen 20 und 50 m, am Ufer gar nicht.':'Im Freiwasser, dem Plankton nach. Schwärme findest du am besten mit dem Echolot.',q:[SEE,LAZ,IBK]},
 {id:'zander',ids:['zander'],n:'Zander',k:'Zander',z:2,typ:'Zieht im Frühjahr ans Ufer',lz:[4,5],
  d:m=>inM(m,4,5)?[1,6]:inM(m,6,7,8)?[5,15]:inM(m,9,10,11)?[8,20]:[12,25],
  w:m=>inM(m,4,5)?'Wandert ins ufernahe Flachwasser. Die Männchen bewachen dort die Nester.':'Vorwiegend im freien Wasser.'+(inM(m,9,10)?' Im Herbst 2019 standen die meisten in der Bregenzer und der Fußacher Bucht.':' Eine Untersuchung im Herbst 2019 fand die meisten in der Bregenzer und der Fußacher Bucht.'),q:[IBK,SEE]},
 {id:'seeforelle',ids:['seeforelle'],n:'Seeforelle',k:'Seeforelle',z:2,typ:'Wanderfisch, weite Strecken',lz:[11,12],
  d:m=>inM(m,9,10,11,12,1)?[3,28,1]:inM(m,6,7,8)?[15,35]:[0,12],
  w:m=>(inM(m,10,11,12,1)?'Laichzug: In die Leiblach steigt sie meist von Ende Oktober bis Anfang Januar auf, vor allem bei Hochwasser und in der ersten Nachthälfte. ':inM(m,7,8,9)?'Die ersten Fische ziehen schon Richtung Argen und Alpenrhein, in der Bregenzerach sind fast immer welche. ':inM(m,4,5,6)?'Von Mitte April bis Anfang Juni kommen die jungen Seeforellen aus den Zuflüssen in den See. ':'')+'Mit Peilsender legte eine bis zu 40 km an einem Tag zurück, eine andere folgte der Haldenkante von Rorschach bis Wallhausen.',q:[TEL,HYD]}
];
if(typeof module!=='undefined')module.exports.ORTE=ORTE;
