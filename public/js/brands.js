// Marcas conocidas y sus logos.
import {clean, findBrand} from './logic.js';
import {catalog} from './catalog.js';
import {esc, icon} from './html.js';

export const brands=[
['Netflix','netflix'],['Spotify','spotify'],['YouTube Premium','youtube','yt premium,yt music,youtube music'],['ChatGPT','chatgpt','openai,gpt,chat gpt'],['Uber One','uber','uber'],['Disney+','#071e43','disney','Disney+'],['Prime Video','#1072be','amazon prime,amazon video,prime','prime'],['HBO Max','#202023','max,hbo','HBO'],['Google One','#fff','google drive,google storage','G'],['iCloud+','#fff','icloud,apple cloud','☁'],['Apple Music','#f63554','itunes','♫'],['Apple TV+','#171717','apple tv','tv+'],['Mercado Libre','#ffe600','meli,meli plus,mercadolibre','meli+'],['PedidosYa Plus','#f42a4c','pedidosya','PY'],['Rappi Pro','#ff544f','rappi','Rappi'],['PlayStation Plus','#0247aa','ps plus,psn,playstation','PS+'],['Xbox Game Pass','#107c10','xbox,game pass','X'],['Nintendo Switch Online','#e60012','nintendo','N'],['Paramount+','#1654d8','paramount','P+'],['Crunchyroll','#f47521','','C'],['Deezer','#8d2aff','','♥'],['Tidal','#111','','◆'],['Starlink','#141414','','ST'],['DirecTV GO','#0a3573','dgo,directv','DGO'],['Flow','#002a2f','personal flow','flow'],['Canva','#00afc3','','Canva'],['Notion','#fff','','N'],['Dropbox','dropbox'],['Figma','figma'],['Claude','claude','anthropic'],['Gemini','#fff','google gemini,google ai','✦'],['Microsoft 365','#fff','office,office365,onedrive,microsoft','M'],['Adobe','#ec1818','photoshop,lightroom,acrobat','A'],['GitHub','#1b1e22','copilot','GH'],['Cursor','#202020','','◈'],['Vercel','#111','','▲'],['Supabase','#191d1c','','ϟ'],['Cloudflare','#ff8124','','☁'],['Docker','#1279ec','','▥'],['Slack','#48134d','','✳'],['Perplexity','#137c86','','✳'],['Grok','#111','xai','Ø'],['Discord Nitro','#5865f2','discord','☯'],['Twitch','#9146ff','','T'],['X Premium','#070707','twitter','𝕏'],['LinkedIn Premium','#0a66c2','linkedin','in'],['Duolingo','#58bc04','','duo'],['Strava','#fc4c02','','△'],['Telegram Premium','#299dda','telegram','➤'],['Zoom','#267cff','','zoom'],['Proton','#6d4aff','','P'],['NordVPN','#4687ff','','▲'],['Bitwarden','#175ddc','','◊'],['Audible','#fa9c19','','◢'],['Kindle Unlimited','#25475c','kindle','K']
].map(([name,style,alias='',mark=''])=>({name,style,mark,keys:[name,...alias.split(',')].map(clean).filter(Boolean)}));
export const groups=catalog(brands,clean);
export const matchBrand=name=>findBrand(brands,name);
export function hostOf(input){
 if(!input||typeof input!=='string')return '';
 try{
 const url=new URL(/^https?:\/\//i.test(input)?input:'https://'+input),h=url.hostname.toLowerCase().replace(/^www\./,'');
 return !url.username&&!url.password&&h.length<180&&/^(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,24}$/.test(h)&&!/\.(?:local|internal|test|localhost)$/.test(h)?h:''
 }catch{return ''}
}
export function logo(name,website=''){
 const b=matchBrand(name),host=hostOf(website);
 if(host)return `<span aria-hidden="true" class="logo" style="background:#414f66">${esc(name[0]?.toUpperCase()||'?')}<img class="autoLogo" referrerpolicy="no-referrer" alt="" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&amp;sz=128"></span>`;
 if(!b)return name.trim()?originalLogo(name):`<span class="logo" style="background:#e9e9ea;color:#888">${icon('plus')}</span>`;
 if(b.style[0]!=='#')return originalLogo(b.style);
 const ink=({'Google One':'#4285f4','iCloud+':'#40a8ff','Mercado Libre':'#27357d','Gemini':'#6e77ff','Notion':'#181818','Supabase':'#43d496','Microsoft 365':'#2564b2','Flow':'#43ead3'})[b.name]||'white';
 const vectors={
 'Google One':'<path fill="#4285F4" d="M40 24q0-2-.4-3H24v6h9q-1 3-4 5l5 4q6-4 6-12"/> <path fill="#34a853" d="M34 36q-4 4-10 4-10 0-14.4-9l5-4q3 7 9 7 3 0 5-2Z"/> <path fill="#fbbc05" d="M9.6 31a16 16 0 0 1 0-14l5 4q-1 3 0 6Z"/> <path fill="#ea4335" d="M9.6 17A16 16 0 0 1 35 12l-4.6 5a10 10 0 0 0-15.8 4Z"/>',
 'Microsoft 365':'<path d="M8 8h15v15H8z" fill="#f25022"/><path d="M25 8h15v15H25z" fill="#7fba00"/><path d="M8 25h15v15H8z" fill="#00a4ef"/><path d="M25 25h15v15H25z" fill="#ffb900"/>',
 'Gemini':'<defs><linearGradient id="spark" x2="1" y2="1"><stop stop-color="#ed6769"/><stop offset=".5" stop-color="#896ae8"/><stop offset="1" stop-color="#2c9bff"/></linearGradient></defs><path d="M24 3Q26 22 45 24Q26 26 24 45Q22 26 3 24Q22 22 24 3" fill="url(#spark)"/>',
 'Telegram Premium':'<path d="M7 23 39 10l-6 28-11-8-6 4v-7l16-12-19 10z" fill="#fff"/>',
 'Supabase':'<path d="M27 4 8 28h14l-1 16 19-25H26z" fill="#3cd59a"/>',
 'Vercel':'<path d="M24 9 41 38H7Z" fill="white"/>',
 'Adobe':'<path d="M6 37 17 9h6L12 37zm36 0L31 9h-6l11 28zM17 32l7-14 7 19h-5l-2-5z" fill="white"/>',
 'Notion':'<path fill="none" stroke="#111" stroke-width="2.3" d="m7 8 28-2 6 5v29L13 42l-6-5ZM7 8l6 6v28m0-28 28-3"/><text x="17" y="35" font-size="24" font-family="serif" font-weight="bold">N</text>',
 'Apple Music':'<path fill="white" d="M18 14 36 10v20a6 5 0 1 1-3-4V16l-12 3v15a6 5 0 1 1-3-4z"/>',
 'iCloud+':'<path fill="#41a3ff" d="M14 35a8 8 0 0 1-2-16 12 12 0 0 1 23 1 8 8 0 0 1 0 15z"/>',
 'Tidal':'<path d="m6 20 6-6 6 6-6 6zm12 0 6-6 6 6-6 6zm12 0 6-6 6 6-6 6zm-12 12 6-6 6 6-6 6Z" fill="#fff"/>'
 };
 return `<span class="logo" aria-hidden="true" style="background:${b.style};color:${ink}">${vectors[b.name]?`<svg viewBox="0 0 48 48">${vectors[b.name]}</svg>`:`<span class="wordmark" style="font-size:${Math.min(54,122/b.mark.length)}cqw">${b.mark}</span>`}</span>`
}
export function originalLogo(name){
 const n=name.toLowerCase().replace(/\s/g,'');
 let color='#484b74',svg='',inside='';
 if(n==='chatgpt'||n==='openai'){
 color='#fff';svg=Array.from({length:6},(_,i)=>`<path transform="rotate(${60*i} 24 24)" d="M17.4 27.81V14A8.4 8.4 0 0 1 34 12.2" fill="none" stroke="#111" stroke-width="2.65" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
 }else if(n==='uber'){color='#090909';inside='<span class="uber">Uber<br><b>One</b></span>'}
 else if(n==='netflix'){color='#090909';svg='<path fill="#b20710" d="M15 7h6v33l-6 1zm12 0h6v34l-6-1z"/><path fill="#ed0813" d="M15 7h6l12 34-6-1z"/>'}
 else if(n==='spotify'){color='#111';svg='<circle cx="24" cy="24" r="19" fill="#1ed760"/><path d="M12 19q14-5 25 1M14 25q11-4 21 1M15 31q10-3 18 1" fill="none" stroke="#111" stroke-linecap="round" stroke-width="3.4"/>'}
 else if(n==='youtube'){color='white';svg='<rect x="5" y="11" width="38" height="26" rx="8" fill="#f00"/><path fill="white" d="M20 18v12l11-6z"/>'}
 else if(n==='figma'){color='#161616';svg=['#f24e1e','#ff7262','#a259ff','#1abcfe','#0acf83'].map((c,i)=>`<circle cx="${18+i%2*12}" cy="${12+Math.floor(i/2)*12}" r="6" fill="${c}"/>`).join('')}
 else if(n==='dropbox'){color='#0666ff';svg='<path fill="#fff" d="m5 16 10-6 9 6-9 6zm19 0 9-6 10 6-10 6zM5 28l10-6 9 6-9 6zm19 0 9-6 10 6-10 6zm-9 7 9-6 9 6-9 6z"/>'}
 else if(n==='claude'){color='#d97757';svg=Array.from({length:12},(_,i)=>`<path fill="white" transform="rotate(${30*i} 24 24)" d="M22 24 20 7l5-1v18z"/>`).join('')}
 else{color=['#0071b8','#42467d','#a74e28','#1f7260','#7746ad','#9b415e'][n.codePointAt(0)%6];inside=esc([...name][0].toUpperCase())}
 return `<span aria-hidden="true" class="logo" style="background:${color}">${svg?`<svg viewBox="0 0 48 48">${svg}</svg>`:inside}</span>`
}
