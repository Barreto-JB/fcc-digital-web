(()=>{
const input=document.getElementById('dictation'),parse=document.getElementById('parse');
const make=(label,id)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.id=id;return b};
const btn=make('Iniciar ditado','voiceStart'),stop=make('Parar ditado','voiceStop'),test=make('Testar microfone','voiceTest');
const msg=document.createElement('p');msg.id='voiceStatus';msg.setAttribute('role','status');
const help=document.createElement('p');help.textContent='Alternativa: clique no campo de texto e pressione Windows + H, ou use o microfone do teclado do iPhone. Para informações sigilosas, utilize somente um método de ditado autorizado pela instituição.';
const meter=document.createElement('meter');meter.min=0;meter.max=1;meter.value=0;meter.hidden=true;meter.style.width='100%';
parse.before(btn,stop,test,msg,meter,help);stop.disabled=true;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null,stream=null,ctx=null,raf=0,timer=0,session=0,active=false;
function clearAudio(){cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(ctx)ctx.close().catch(()=>{});ctx=null;meter.hidden=true}
function finish(message){session++;clearTimeout(timer);clearAudio();if(rec){const r=rec;rec=null;try{r.abort()}catch{}}active=false;btn.disabled=false;test.disabled=false;stop.disabled=true;msg.textContent=message}
const explain=e=>({NotAllowedError:'Acesso negado pelo navegador ou Windows. Verifique as permissões de microfone do sistema e do site.',NotFoundError:'Nenhum microfone encontrado.',NotReadableError:'Não foi possível acessar o microfone. Verifique se outro aplicativo está usando o dispositivo.',AbortError:'Captura interrompida.',SecurityError:'Captura bloqueada por configuração de segurança.'})[e.name]||e.message||String(e);
async function begin(onlyTest){
 if(active)return;
 if(!onlyTest&&!SR){msg.textContent='Este navegador não oferece reconhecimento de voz. Use Chrome ou Windows + H.';return}
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){msg.textContent='A captura requer HTTPS e um navegador compatível.';return}
 if(!onlyTest&&!confirm('O reconhecimento de voz do navegador pode enviar áudio ao fornecedor. Prossiga somente se o uso estiver autorizado pela instituição.'))return;
 active=true;btn.disabled=true;test.disabled=true;stop.disabled=false;const id=++session;msg.textContent='Solicitando acesso ao microfone do navegador…';
 timer=setTimeout(()=>{if(id===session)finish('Sem resposta do microfone em 15 segundos. Verifique o ícone de permissão junto ao endereço e as configurações do Windows.')},15000);
 try{
 const captured=await navigator.mediaDevices.getUserMedia({audio:true});
 if(id!==session){captured.getTracks().forEach(t=>t.stop());return}
 stream=captured;clearTimeout(timer);msg.textContent='Microfone autorizado. '+(onlyTest?'Fale para verificar o nível de áudio.':'Iniciando reconhecimento de voz…');
 if(onlyTest){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC){finish('Microfone autorizado, mas medição indisponível.');return}
 ctx=new AC();await ctx.resume();if(id!==session)return;
 const a=ctx.createAnalyser();a.fftSize=1024;ctx.createMediaStreamSource(stream).connect(a);const buf=new Float32Array(a.fftSize);meter.hidden=false;
 const tick=()=>{if(id!==session)return;a.getFloatTimeDomainData(buf);meter.value=Math.min(1,Math.sqrt(buf.reduce((s,v)=>s+v*v,0)/buf.length)*5);raf=requestAnimationFrame(tick)};tick();
 timer=setTimeout(()=>{if(id===session)finish('Teste de microfone encerrado.')},15000);return;
 }
 clearAudio();
 const r=new SR();rec=r;r.lang='pt-BR';r.interimResults=true;r.continuous=true;const base=input.value.trim();let final='';
 timer=setTimeout(()=>{if(id===session)finish('Microfone autorizado, mas o serviço de reconhecimento não respondeu. Tente Chrome ou Windows + H.')},12000);
 r.onstart=()=>{if(id!==session)return;clearTimeout(timer);msg.textContent='Reconhecimento iniciado. Aguardando áudio…';timer=setTimeout(()=>{if(id===session)finish('Nenhuma transcrição recebida. Teste o microfone ou utilize Windows + H.')},20000)};
 r.onaudiostart=()=>{if(id===session)msg.textContent='Microfone ativo. Fale agora.'};
 r.onresult=e=>{if(id!==session)return;clearTimeout(timer);let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const s=e.results[i][0].transcript;if(e.results[i].isFinal)final+=' '+s;else interim+=s}input.value=[base,final,interim].filter(Boolean).join(' ').trim();input.dispatchEvent(new Event('input',{bubbles:true}));msg.textContent='Transcrevendo…'};
 r.onerror=e=>{if(id===session)finish(({ 'not-allowed':'Reconhecimento de voz bloqueado pelo navegador.','service-not-allowed':'Serviço de reconhecimento indisponível neste navegador.','audio-capture':'Falha ao capturar áudio para reconhecimento.','network':'Microfone autorizado, mas o serviço de voz falhou na rede. Tente Chrome ou Windows + H.','no-speech':'Nenhuma fala detectada.'})[e.error]||'Erro de reconhecimento: '+e.error)};
 r.onend=()=>{if(id===session)finish('Ditado encerrado. Revise o texto e distribua os campos.')};r.start();
 }catch(e){if(id===session)finish(explain(e))}
}
btn.onclick=()=>begin(false);test.onclick=()=>begin(true);stop.onclick=()=>{if(rec){try{rec.stop();msg.textContent='Finalizando ditado…';clearTimeout(timer);timer=setTimeout(()=>finish('Ditado encerrado.'),3000)}catch{finish('Ditado encerrado.')}}else finish('Teste encerrado.')};
document.getElementById('reset').addEventListener('click',()=>{if(active)finish('Ditado interrompido.')});
})();