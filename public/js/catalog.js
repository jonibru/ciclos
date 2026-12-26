// Identidad local para trabajar también sin conexión.
export const sections = [
 ['Series, cine y TV',[
  'Apple TV+','Crunchyroll','DirecTV GO','Disney+','Flow','HBO Max','Netflix','Paramount+','Prime Video','YouTube Premium',
  ['MUBI','12121a','MUBI'],['Viki','1266ff','viki'],['F1 TV','e00000','F1','formula uno'],['NBA League Pass','15469e','NBA'],['DAZN','202126','DAZN'],['Universal+','121216','U+'],['TNT Sports','ce0084','TNT'],['Claro video','e42d27','claro']
 ]],
 ['Música y audio',[
  'Spotify','Deezer','Apple Music','Tidal','Audible',['YouTube Music','ed1623','▶','yt music'],['SoundCloud Go+','ff5500','☁','soundcloud'],['Amazon Music','25256f','music'],['Bandcamp','238ca8','bc'],['Pocket Casts','ee4141','◉'],['Storytel','e95733','storytel']
 ]],
 ['Inteligencia artificial',[
  'ChatGPT','Claude','Gemini','Grok','Perplexity','Cursor',['GitHub Copilot','2d3032','◉','copilot'],['Microsoft Copilot','107aab','Co'],['Midjourney','313743','MJ'],['ElevenLabs','111111','Ⅱ'],['Suno','e15129','Suno'],['Runway','111111','R'],['Lovable','e85178','♥'],['Replit','e86529','Re'],['Windsurf','0e725e','W'],['Mistral Le Chat','f5751d','M','mistral'],['Kling AI','101015','K'],['Krea','191919','K']
 ]],
 ['Juegos y streaming',[
  'PlayStation Plus','Xbox Game Pass','Nintendo Switch Online','Twitch','Discord Nitro',['EA Play','e7473b','EA'],['Ubisoft+','101115','U+'],['Apple Arcade','df2643','▩'],['Google Play Pass','128572','▶'],['GeForce NOW','568b00','GF','nvidia'],['Fortnite Club','5a36c6','F','fortnite crew'],['Minecraft Realms','468639','M'],['Roblox Premium','222222','◈']
 ]],
 ['Compras y movilidad',[
  'Uber One','Mercado Libre','PedidosYa Plus','Rappi Pro',['Amazon Prime','171e27','prime'],['Club La Nación','1575b9','LN'],['Club Personal','097fb2','club'],['Walmart+','0067ba','W+'],['Cabify','7145c3','C']
 ]],
 ['Nube y productividad',[
  'Google One','iCloud+','Microsoft 365','Notion','Dropbox','Slack','Zoom','Proton',['Google Workspace','3672e3','G'],['OneDrive','1660b7','☁'],['Google Drive','148153','△'],['Todoist','e54338','✓'],['Evernote','13965d','E'],['Trello','0052b4','▥'],['Asana','f05a73','⠟'],['ClickUp','745df4','C'],['Monday.com','ef5364','///'],['MEGA','d42423','M']
 ]],
 ['Diseño y edición',[
  'Adobe','Figma','Canva',['Adobe Creative Cloud','e42127','CC'],['Lightroom','1d3055','Lr'],['Photoshop','031a36','Ps'],['CapCut','18191a','⋈'],['Picsart','9942db','P'],['VSCO','111111','◯'],['Envato Elements','578227','e'],['Freepik','196cff','F'],['Framer','121212','F']
 ]],
 ['Desarrollo y seguridad',[
  'GitHub','Docker','Vercel','Supabase','Cloudflare','NordVPN','Bitwarden',['1Password','126de2','1P'],['JetBrains','141417','JB'],['Linear','625bd6','◓'],['Sentry','4b244f','S'],['Railway','151519','R'],['Render','212024','R'],['DigitalOcean','0479f6','DO'],['AWS','213041','aws','amazon web services'],['Hostinger','6535ef','H'],['Surfshark','0b969e','S'],['ExpressVPN','db2334','E'],['Proton VPN','5247ed','P'],['Resend','111111','R']
 ]],
 ['Internet y telefonía',[
  'Starlink',['Claro','dc1417','Claro'],['Personal','137da9','p'],['Movistar','008bd2','M'],['Telecentro','16368e','TC'],['iPlan','be133b','ip'],['Tuenti','e60073','tu'],['DIRECTV Internet','116da3','DTV'],['Claro hogar','e32222','Claro']
 ]],
 ['Lectura y educación',[
  'Kindle Unlimited','Duolingo',['Coursera','0754cb','c'],['Udemy','6927bb','u'],['Platzi','20333e','P'],['Domestika','e43828','D'],['Medium','121212','M'],['Scribd','007b78','S'],['Clarín','d52f2a','Clarín'],['La Nación','1474bd','LN'],['The New York Times','111111','T','nyt'],['The Economist','df1723','E'],['TradingView','16191e','TV']
 ]],
 ['Redes y comunidad',[
  'Telegram Premium','LinkedIn Premium','X Premium',['Meta Verified','116cf4','∞','facebook,instagram'],['Tinder','fa475f','t'],['Bumble','ecac11','b'],['Reddit Premium','f74c00','●'],['Patreon','171717','P'],['Snapchat+','e9ba00','S'],['Substack','ff6719','S']
 ]],
 ['Salud y actividad física',[
  'Strava',['Smart Fit','161616','fit'],['Megatlon','09408b','M'],['SportClub','ce2228','SC'],['Gympass','b448c9','G','wellhub'],['Fitbit Premium','007580','✧'],['Calm','236bd4','Calm'],['Headspace','ef7822','●'],['MyFitnessPal','0b5fe5','MFP'],['Apple Fitness+','171717','◎']
 ]]
];
export function catalog(brands,clean){
 return sections.map(([category,items],index)=>({category,index,items:items.map(item=>{
  if(typeof item==='string'){
   const brand=brands.find(b=>b.name===item);
   if(!brand)throw Error(item);
   return brand
  }
  const [name,color,mark,alias='']=item;
  const brand={name,style:'#'+color,mark,keys:[name,...alias.split(',')].map(clean).filter(Boolean)};
  brands.push(brand);
  return brand
 }).sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true}))}))
}
