(()=>{
const input=document.getElementById('dictation'), parse=document.getElementById('parse');
const btn=document.createElement('button');btn.type='button';btn.textContent='🎙 Iniciar ditado';btn.id='voiceStart';
const stop=document.createElement('button');stop.type='button';stop.textContent='Parar ditado';stop.disabled=true;
const msg=document.createElement('p');msg.setAttribute('role','status');
const consent=document.createElement('label');consent.className='check';const check=document.createElement('input');check.type='checkbox';consent.append(check,document.createTextNode('Teste com dados fictícios: autorizo o reconhecimento de voz do navegador, que pode enviar áudio ao fornecedor.'));
parse.before(btn,stop,msg);
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){btn.disabled=true;msg.textContent='Reconhecimento indisponível neste navegador. Utilize Chrome/Edge ou o microfone do teclado do iPhone.';return}
let rec,base='',final='',active=false;
function reset(){active=false;btn.disabled=false;stop.disabled=true}
btn.onclick=()=>{if(!confirm('Autoriza o reconhecimento de voz para este teste? Utilize apenas dados fictícios: o navegador pode enviar áudio ao fornecedor de reconhecimento.'))return;if(active)return;rec=new SR();rec.lang='pt-BR';rec.interimResults=true;rec.continuous=true;base=input.value.trim();final='';active=true;btn.disabled=true;stop.disabled=false;msg.textContent='Solicitando acesso ao microfone…';
rec.onstart=()=>{msg.textContent='Ouvindo… fale agora.'};
rec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const s=e.results[i][0].transcript;if(e.results[i].isFinal)final+=' '+s;else interim+=s}input.value=[base,final,interim].filter(Boolean).join(' ').trim();input.dispatchEvent(new Event('input',{bubbles:true}))};
rec.onerror=e=>{msg.textContent=({'not-allowed':'Permissão de microfone negada. Autorize nas configurações do site.','audio-capture':'Microfone não encontrado.','network':'Serviço de voz indisponível. Verifique a internet.','no-speech':'Nenhuma fala detectada.'})[e.error]||'Erro de voz: '+e.error;reset()};
rec.onend=()=>{if(active)msg.textContent='Ditado encerrado. Revise o texto e distribua os campos.';reset()};
try{rec.start()}catch(e){msg.textContent=e.message;reset()}};
stop.onclick=()=>{if(active)rec.stop()};
document.getElementById('reset').addEventListener('click',()=>{if(active)rec.abort()});
})();