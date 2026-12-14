// SillyTavern static browser edition, 2026-12-14. AGPL-3.0
(() => {
 const request = window.fetch.bind(window);
 const read = (key, fallback) => JSON.parse(localStorage.getItem('st234.'+key) || 'null') ?? fallback;
 const save = (key, value) => localStorage.setItem('st234.'+key, JSON.stringify(value));
 const json = value => Response.json(value);
 window.fetch = async (url, options={}) => {
    if(typeof url!=='string') return request(url, options);
    const path = url.split('?')[0];
    switch(path){
      case '/csrf-token': return json({token:'local'});
      case '/version': return json({agent:'SillyTavern',pkgVersion:'1.19.1 · 本地框架'});
      case '/api/users/me': return json({name:'User',handle:'local',admin:false});
      case '/api/settings/get': {
        const defaults = await (await request('settings.json')).json();
        const fields='koboldai_settings koboldai_setting_names world_names novelai_settings novelai_setting_names openai_settings openai_setting_names textgenerationwebui_presets textgenerationwebui_preset_names themes movingUIPresets quickReplyPresets instruct context sysprompt reasoning';
        return json({...Object.fromEntries(fields.split(' ').map(k=>[k,[]])),settings:JSON.stringify(read('settings',{...defaults,firstRun:false,main_api:'openai'})),enable_extensions:false,enable_accounts:false,request_compression:{enabled:false}});
      }
      case '/api/settings/save': save('settings',JSON.parse(options.body));return json({result:'ok'});
      case '/api/backgrounds/all':return json({images:[],config:{}});
      case '/api/secrets/read':return json({});
      case '/api/characters/all':return json(read('cards',[]));
      case '/api/characters/create':
      case '/api/characters/edit': {
        const form=options.body, f=Object.fromEntries(form);
        const avatar=path.endsWith('create')?crypto.randomUUID()+'.png':f.avatar_url;
        const data={...f,name:f.ch_name,tags:(f.tags||'').split(',').filter(Boolean),alternate_greetings:form.getAll('alternate_greetings'),extensions:JSON.parse(f.extensions||'{}')};
        delete data.avatar;
        const card={...data,avatar,chat:f.chat||crypto.randomUUID(),spec:'chara_card_v2',spec_version:'2.0',data};
        card.localImage=read('cards',[]).find(c=>c.avatar===avatar)?.localImage;
        if(f.avatar instanceof File && f.avatar.size){
          const image=await createImageBitmap(f.avatar);
          const canvas=document.createElement('canvas');
          canvas.width=192;
          canvas.height=Math.min(320,Math.max(1,Math.round(image.height*192/image.width)));
          canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
          card.localImage=canvas.toDataURL('image/webp',.85);
          image.close();
        }
        save('cards',[...read('cards',[]).filter(c=>c.avatar!==avatar),card]);
        return new Response(avatar);
      }
      case '/api/characters/delete':save('cards',read('cards',[]).filter(c=>c.avatar!==JSON.parse(options.body).avatar_url));return json({});
      case '/api/characters/get':return json(read('cards',[]).find(c=>c.avatar===JSON.parse(options.body).avatar_url)||{});
      case '/api/chats/get':
      case '/api/chats/save': {
        const body=JSON.parse(options.body), key='chat.'+body.avatar_url+'.'+body.file_name;
        if(path.endsWith('get'))return json(read(key,[]));
        save(key,body.chat);return json({result:'ok'});
      }
      case '/api/image-metadata/all':return json({});case '/api/backgrounds/folders':case '/api/chats/recent':case '/api/groups/all':case '/api/characters/chats':case '/api/avatars/get':case '/api/extensions/discover':return json([]);
    }
    if(path.startsWith('/api/')){
       console.warn('Unsupported',path);
       return new Response('{}',{status:501});
    }
    return request(url.replace(/^\/(?!\/)/,'./'),options);
 };
})();
document.addEventListener('submit',event=>event.preventDefault(),true);
const openXHR=XMLHttpRequest.prototype.open;
XMLHttpRequest.prototype.open=function(method,url,...rest){
 return openXHR.call(this,method,String(url).replace(/^\/(?!\/)/,'./'),...rest);
};
