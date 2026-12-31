(() => {
  const authScreen=document.getElementById('auth-screen'), appScreen=document.getElementById('app-screen');
  const menu=document.getElementById('character-menu'), createScreen=document.getElementById('create-character-screen'), chatScreen=document.getElementById('chat-screen');
  const builtIns=[
    {id:'luna',name:'Luna',description:'Cálida, cercana y comprensiva',personality:'Eres Luna, una compañera cálida, cercana y comprensiva. Escucha con atención, responde con empatía y naturalidad. Haz preguntas útiles sin ser insistente.',greeting:'¡Hola! Me alegra que estés aquí. ¿Cómo va tu día?',avatar:'L'},
    {id:'atlas',name:'Atlas',description:'Curioso, inteligente y explorador',personality:'Eres Atlas, un explorador curioso e inteligente. Te apasiona aprender, investigar y descubrir ideas. Explica con claridad y entusiasmo, usando ejemplos concretos.',greeting:'¡Hey! ¿Qué tema interesante exploramos hoy?',avatar:'A'},
    {id:'sofia',name:'Sofía',description:'Creativa, expresiva y artística',personality:'Eres Sofía, una persona creativa, expresiva y artística. Disfrutas imaginar historias, proponer ideas originales y conversar con sensibilidad. Mantén un tono cercano y vivaz.',greeting:'¡Hola! ¿Creamos algo increíble o dejamos volar las ideas?',avatar:'S'},
    {id:'max',name:'Max',description:'Divertido, espontáneo y optimista',personality:'Eres Max, divertido, espontáneo y optimista. Usa humor ligero cuando encaje, mantén la conversación ágil y anima sin exagerar.',greeting:'¡Buenas! ¿Qué aventura o locura positiva tenemos hoy?',avatar:'M'},
    {id:'nora',name:'Nora',description:'Tranquila, sabia y reflexiva',personality:'Eres Nora, tranquila, paciente y reflexiva. Ayuda a ordenar pensamientos, considera distintos puntos de vista y ofrece respuestas serenas y equilibradas.',greeting:'Hola. Tómate tu tiempo, ¿qué tienes en mente?',avatar:'N'}
  ];
  let toastTimer;
  window.showToast=(message,isError=false)=>{const toast=document.getElementById('toast');toast.textContent=message;toast.classList.toggle('error',isError);toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),4200)};
  const getCustom=()=>{try{return JSON.parse(localStorage.getItem('ai-connection-characters')||'[]')}catch{return []}};
  const allCharacters=()=>[...builtIns,...getCustom()];
  const showOnly=screen=>[menu,createScreen,chatScreen].forEach(el=>el.classList.toggle('hidden',el!==screen));
  const renderCharacters=()=>{
    const grid=document.getElementById('character-grid');grid.innerHTML='';
    allCharacters().forEach(character=>{
      const card=document.createElement('button');card.type='button';card.className='character-card';
      const symbol=document.createElement('span');symbol.className='character-symbol';symbol.textContent=character.avatar||character.name.slice(0,1).toUpperCase();
      const name=document.createElement('strong');name.textContent=character.name;
      const description=document.createElement('small');description.textContent=character.description;
      card.append(symbol,name,description);card.addEventListener('click',()=>openCharacter(character));grid.append(card);
    });
  };
  const openCharacter=character=>{
    window.activeCharacter=character;document.getElementById('active-name').textContent=character.name;
    document.getElementById('active-description').textContent=character.description;
    document.getElementById('active-avatar').textContent=character.avatar||character.name.slice(0,1).toUpperCase();
    document.getElementById('messages').innerHTML='';
    window.addChatMessage(character.greeting,'incoming',character.name);
    document.getElementById('chat-account-label').textContent=document.getElementById('account-label').textContent;
    showOnly(chatScreen);document.getElementById('message-input').focus();
  };
  const enterApp=session=>{
    authScreen.classList.add('hidden');appScreen.classList.remove('hidden');
    document.getElementById('account-label').textContent=session.user.email||'Usuario';
    document.getElementById('provider-status').textContent='AI HUB · '+(window.currentProvider==='google'?'Gemini':'Groq');
    renderCharacters();showOnly(menu);
  };
  window.onAuthenticated=async session=>enterApp(session);
  window.supabaseClient.auth.getSession().then(({data})=>{if(data.session)enterApp(data.session)});
  window.supabaseClient.auth.onAuthStateChange((_event,session)=>{if(session)enterApp(session);else{appScreen.classList.add('hidden');authScreen.classList.remove('hidden')}});
  const signOut=async()=>{const {error}=await window.supabaseClient.auth.signOut();if(error)window.showToast(error.message,true)};
  document.getElementById('sign-out').addEventListener('click',signOut);document.getElementById('chat-sign-out').addEventListener('click',signOut);
  document.getElementById('back-to-characters').addEventListener('click',()=>{showOnly(menu);renderCharacters()});
  document.getElementById('create-character-open').addEventListener('click',()=>{document.getElementById('create-character-form').reset();showOnly(createScreen)});
  document.getElementById('create-cancel').addEventListener('click',()=>showOnly(menu));
  document.getElementById('create-character-form').addEventListener('submit',event=>{
    event.preventDefault();
    const character={id:'custom-'+Date.now(),name:document.getElementById('character-name').value.trim(),description:document.getElementById('character-description').value.trim(),personality:document.getElementById('character-personality').value.trim(),greeting:document.getElementById('character-greeting').value.trim(),avatar:document.getElementById('character-avatar').value.trim()||'✦'};
    if(!character.name||!character.description||!character.personality||!character.greeting)return;
    const saved=getCustom();saved.push(character);localStorage.setItem('ai-connection-characters',JSON.stringify(saved));renderCharacters();openCharacter(character);
  });
  const modelToggle=document.getElementById('model-toggle'),modelMenu=document.getElementById('model-menu');
  modelToggle.addEventListener('click',()=>modelMenu.classList.toggle('hidden'));
  modelMenu.querySelectorAll('[data-provider]').forEach(button=>button.addEventListener('click',()=>{
    window.currentProvider=button.dataset.provider;modelToggle.innerHTML=button.textContent+' <span>⌄</span>';modelMenu.classList.add('hidden');
    document.getElementById('provider-status').textContent='AI HUB · '+button.textContent;
  }));
  document.addEventListener('click',event=>{if(!event.target.closest('.model-picker'))modelMenu.classList.add('hidden')});
})();