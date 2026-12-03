(function(root){
const P=typeof module==='object'?require('pdf-lib'):root.PDFLib;
const decode=s=>{try{return decodeURIComponent(s.replace(/#([0-9A-F]{2})/gi,'%$1'))}catch{return s}};
function dateValue(value,withTime=false){
 const raw=String(value||'').trim();
 const clean=raw.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const months=['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
 let m=clean.match(/^(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(\d{4})(.*)$/),d,mo,y,tail;
 if(m){[,d,mo,y,tail]=m}else if(m=clean.match(/^(\d{4})-(\d{2})-(\d{2})(.*)$/)){[,y,mo,d,tail]=m}else if(m=clean.match(/^(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})(.*)$/)){[,d,mo,y,tail]=m;mo=months.indexOf(mo)+1}else throw Error('Data inválida. Use DD/MM/AAAA.');
 const dt=new Date(Date.UTC(+y,+mo-1,+d));
 if(+y<1900||dt.getUTCFullYear()!==+y||dt.getUTCMonth()!==+mo-1||dt.getUTCDate()!==+d)throw Error('Data inválida: confira dia, mês e ano.');
 const pad=x=>String(x).padStart(2,'0'),date=pad(d)+'/'+pad(mo)+'/'+y;
 if(!withTime){if(tail.trim())throw Error('Informe apenas a data do atendimento, sem horário.');return date}
 tail=tail.trim().replace(/^[,\s]+/,'').replace(/^(as\s+|t)/,'');
 const h=tail.match(/^(\d{1,2})(?::(\d{2})|\s*h(?:oras?)?(?:\s*e?\s*(\d{1,2})(?:\s*minutos?)?)?)$/);
 if(!h||+h[1]>23||+(h[2]||h[3]||0)>59)throw Error('Data e hora da coleta inválidas. Use DD/MM/AAAA HH:MM.');
 return date+' '+pad(h[1])+':'+pad(h[2]||h[3]||0);
}
async function fill(bytes,data){
 data={...data,date:dateValue(data.date),time:dateValue(data.time,true)};
 const doc=await P.PDFDocument.load(bytes), form=doc.getForm(), fields=form.getFields();
 const norm=s=>decode(s).trim().toUpperCase();
 const find=pred=>{const a=fields.filter(f=>pred(norm(f.getName())));if(a.length!==1)throw Error('Campo PDF ausente ou ambíguo');return a[0]};
 const t=(pred,v)=>{const f=find(pred),value=v||'',max=f.getMaxLength();if(max!==undefined&&value.length>max)throw Error('Campo '+norm(f.getName())+': '+value.length+' caracteres; máximo '+max+'. Revise sem omitir informações.');f.setText(value);};
 const c=(n,v)=>{const f=find(s=>s===n);v?f.check():f.uncheck()};
 const suffix=s=>n=>n.endsWith(s);
 // The original template uses CRLF. pdf-lib treats CR and LF separately,
 // introducing blank lines that clip questions 4 and 5 in the flattened PDF.
 const exam=find(suffix('ESPECIFICAR REQUISIÇÃO EXAMES')).getText()?.replace(/\r\n?/g,'\n').trim();
 if(data.mode==='drug'&&!exam?.trim())throw Error('Modelo sem texto de exames');
 for(const f of fields){if(f instanceof P.PDFTextField)f.setText('');else if(f instanceof P.PDFCheckBox)f.uncheck()}
 for(const [key,end] of Object.entries({unit:'1 - SUBMETENTE',type:'1 - TIPO',date:'1 - DATA DO ATENDIMENTO',bu:'1 - BU Nº',address:'1 - ENDEREÇO',people:'1 - NOME DO ENVOLVIDO',collector:'CAIXA DE TEXTO 1',time:'2 - HORA COLETA / APREENSÃO',notes:'2 - MAIORES INFORMAÇÕES'}))t(suffix(end),data[key]);
 for(let i=0;i<data.items.length;i++){const re=new RegExp('ITEM '+(i+1)+'\\s*-');t(n=>re.test(n)&&n.endsWith('DESCRIÇÃO'),data.items[i].desc);t(n=>re.test(n)&&n.endsWith('ENV ENTREGA'),data.items[i].seal)}
 c('AUTORIDADE POLICIAL',data.authority===true);c('SIM',data.items.length>6);c('NÃO',data.items.length<=6);
 c('REQUISIÇÃO DE EXAME',data.mode==='drug');c('ENCAMINHAMENTO DE MATERIAL',data.mode==='other');
 t(suffix('ESPECIFICAR REQUISIÇÃO EXAMES'),data.mode==='drug'?exam:'');
 form.updateFieldAppearances(await doc.embedFont(P.StandardFonts.Helvetica));
 form.flatten();if(!data.extra)doc.removePage(3);if(data.items.length<=6)doc.removePage(2);return doc.save();
}
const api={fill,dateValue};if(typeof module==='object')module.exports=api;else root.FCC=api;
})(globalThis);
