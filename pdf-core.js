(function(root){
const P=typeof module==='object'?require('pdf-lib'):root.PDFLib;
const decode=s=>{try{return decodeURIComponent(s.replace(/#([0-9A-F]{2})/gi,'%$1'))}catch{return s}};
async function fill(bytes,data){
 const doc=await P.PDFDocument.load(bytes), form=doc.getForm(), fields=form.getFields();
 const norm=s=>decode(s).trim().toUpperCase();
 const find=pred=>{const a=fields.filter(f=>pred(norm(f.getName())));if(a.length!==1)throw Error('Campo PDF ausente ou ambíguo');return a[0]};
 const t=(pred,v)=>{const f=find(pred);f.setText(v||'');};
 const c=(n,v)=>{const f=find(s=>s===n);v?f.check():f.uncheck()};
 const suffix=s=>n=>n.endsWith(s);
 const exam=find(suffix('ESPECIFICAR REQUISIÇÃO EXAMES')).getText();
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
const api={fill};if(typeof module==='object')module.exports=api;else root.FCC=api;
})(globalThis);
