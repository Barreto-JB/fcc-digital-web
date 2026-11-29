(function(root){
function extract(raw){
 const s=raw.trim(), values={},items={},warnings=[];
 const re=/(?:\b(natureza(?: do fato)?|tipificação|ocorrência|boletim unificado|bu|endereço|envolvidos|nome dos envolvidos|coletor|responsável pela coleta|data e hora da coleta|hora da coleta|data do atendimento|data|delegacia|unidade|observações)\s*:?\s*|\b(item|e tem|lacre|envelope)\s*(\d+|um|uma|dois|duas|três|tres|quatro|cinco|seis|sete|oito|nove|dez)?\s*:?\s*)/giu;
 const matches=[...s.matchAll(re)], nums={um:1,uma:1,dois:2,duas:2,três:3,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10};
 const aliases={'natureza':'type','natureza do fato':'type','tipificação':'type','ocorrência':'type','boletim unificado':'bu','bu':'bu','endereço':'address','envolvidos':'people','nome dos envolvidos':'people','coletor':'collector','responsável pela coleta':'collector','data e hora da coleta':'time','hora da coleta':'time','data do atendimento':'date','data':'date','delegacia':'unit','unidade':'unit','observações':'notes'};
 const tidy=x=>x.trim().replace(/^[\s:;,]+|[\s;,.]+$/g,'');
 let current=0;const prefix=tidy(s.slice(0,matches[0]?.index??s.length));if(prefix&&matches[0]?.[1]?.toLowerCase().match(/^(bu|boletim unificado)$/))values.type=prefix;
 else if(prefix)warnings.push(prefix);
 for(let i=0;i<matches.length;i++){const m=matches[i],v=tidy(s.slice(m.index+m[0].length,matches[i+1]?.index??s.length));
 if(m[1]){const k=aliases[m[1].toLowerCase()];if(v){if(values[k]&&values[k]!==v)warnings.push('Campo repetido: '+m[1]);else values[k]=v}continue}
 const kind=m[2].toLowerCase(), token=m[3]?.toLowerCase(), n=nums[token]||Number(token);
 if(kind==='item'||kind==='e tem'){if(n>=1&&n<=20){current=n;items[n]??={};if(v)items[n].desc=v;if(kind==='e tem')warnings.push('Confirme a interpretação de “e tem” como item '+n)}else warnings.push('Item sem número: '+v)}
 else{if(!current) {warnings.push('Lacre sem item confirmado: '+[token,v].filter(Boolean).join(' '));continue}items[current]??={};const number=tidy([token,v].filter(Boolean).join(' '));if(/^\d[\d -]*$/.test(number))items[current].seal=number.replace(/ /g,'');else warnings.push('Confira lacre do item '+current+': '+number)}
 }
 return {values,items,warnings};
}
if(typeof module==='object')module.exports={extract};else root.FCCNatural={extract};
})(globalThis);