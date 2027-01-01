
(function () {
  'use strict';
  const scenes = window.RoomScenes || (window.RoomScenes = {});
  function glaze(id, stops, vertical=false) {
    const axis = vertical ? ' x2="0" y2="1"' : '';
    return '<linearGradient id="w04-'+id+'"'+axis+'>'+stops.map(([x,c,a=1]) =>
      '<stop offset="'+x+'%" stop-color="#'+c+'" stop-opacity="'+a+'"/>').join('')+'</linearGradient>';
  }
  const china = glaze('china', [[0,'bf976a'],[6,'f7dfb7'],[18,'fffef5'],[45,'fff8e6'],[73,'cfba98'],[88,'987961'],[97,'dec6a6'],[100,'fff2d5']]);
  const milk = glaze('milk', [[0,'683213'],[42,'b46428'],[80,'df9952'],[100,'914a20']],true);
  const amber = glaze('amber', [[0,'ffcf6b'],[9,'ba530b'],[40,'812700'],[75,'c56506'],[94,'ffbd24'],[100,'ffd477']]);
  const ice = glaze('ice', [[0,'aaeeff',.75],[5,'255362',.6],[13,'b2e5f6',.54],[40,'21445a',.56],[58,'49839b',.66],[86,'c3edff',.77],[95,'46899f',.8],[100,'f2faff',.8]]);
  function glass(name) {
    return glaze(name,[[0,'fcffff',.94],[4,'d1eaff',.18],[10,'061f32',.32],[18,'fffdee',.34],[27,'ffffff',.05],[64,'051f2d',.15],[81,'e2fdff',.13],[89,'f7ffff',.6],[96,'153d53',.25],[100,'fcffff',.94]]);
  }
  const steam = '<g class="wc-steam" stroke="#fff4d9" fill="none" stroke-width="6" stroke-linecap="round"><path d="M163 104 C126 71 204 69 162 14"/><path d="M197 99 C232 69 177 60 210 30"/></g>';
  const coffee = '<defs>'+china+milk+'</defs>'+steam+
    '<ellipse cx="181" cy="254" rx="149" ry="39" fill="url(#w04-china)"/>'+
    '<ellipse cx="181" cy="248" rx="149" ry="39" fill="#fff9e7" stroke="#d29e59" stroke-width="2"/>'+
    '<ellipse cx="178" cy="250" rx="118" ry="27" fill="#b49b7a"/>'+
    '<ellipse cx="184" cy="246" rx="117" ry="25" fill="url(#w04-china)"/>'+
    '<ellipse cx="190" cy="246" rx="89" ry="19" fill="#341b0a" opacity=".54"/>'+
    '<path d="M264 152 C365 94 350 219 246 221" fill="none" stroke="url(#w04-china)" stroke-width="20"/>'+
    '<path d="M63 129 C66 230 121 226 124 244 Q174 262 222 244 C223 225 283 228 285 129Z" fill="url(#w04-china)"/>'+
    '<ellipse cx="174" cy="129" rx="111" ry="36" fill="#fffaea" stroke="#ddb873" stroke-width="3"/>'+
    '<ellipse cx="174" cy="132" rx="102" ry="29" fill="url(#w04-milk)" stroke="#eac898" stroke-width="3"/>'+
    '<g fill="none" stroke="#ffedcc" stroke-linecap="round" stroke-width="3"><path d="M91 132Q133 172 251 143 M113 120Q151 99 235 118 M112 135Q172 164 237 134"/></g>'+
    '<path d="M179 150 C154 145 112 127 143 120 Q160 116 177 128 C192 108 243 120 206 135 Q189 143 179 150" fill="#ffefd6"/>';
  const tea = '<defs>'+glass('mug')+amber+'</defs>'+steam+
    '<path d="M92 136 C-4 102 33 230 105 221" fill="none" stroke="#e4f8fa" stroke-opacity=".74" stroke-width="13"/>'+
    '<ellipse cx="186" cy="265" rx="107" ry="22" fill="#9ab3bb" opacity=".64"/>'+
    '<path d="M90 136L109 248Q190 282 264 248L282 136Z" fill="url(#w04-amber)"/>'+
    '<ellipse cx="186" cy="136" rx="95" ry="22" fill="#f89818" stroke="#ffd981" stroke-width="3"/>'+
    '<path d="M138 132Q104 84 176 119Q185 67 203 104Q204 126 164 139Z" fill="#83aa52"/>'+
    '<path d="M83 99L102 262Q185 298 270 262L289 99Z" fill="url(#w04-mug)" stroke="#d1e3e2" stroke-width="2"/>'+
    '<ellipse cx="186" cy="99" rx="103" ry="23" stroke="#fefff8" fill="#f7f6e7" fill-opacity=".08" stroke-width="4"/>'+
    '<path d="M183 140 Q228 47 242 187" stroke="#fff2c6" stroke-width="2" fill="none"/>'+
    '<g transform="rotate(-8 242 181)"><path d="M223 190L233 178H253L263 190V232H223Z" fill="#edf0cf"/><circle cx="243" cy="185" r="3" fill="#9f7d44"/><path d="M235 220Q223 198 254 196Q254 222 235 220" fill="#326956"/></g>';
  const water = '<defs>'+glass('tumbler')+ice+'</defs>'+
    '<path d="M94 59L112 260Q180 294 249 260L266 59Z" fill="url(#w04-tumbler)" stroke="#d2eeff" stroke-width="3"/>'+
    '<ellipse cx="180" cy="59" rx="86" ry="19" stroke="#e6f5ff" stroke-width="4" fill="#cae8fc" fill-opacity=".08"/>'+
    '<path d="M103 116L116 245Q180 274 244 245L257 116Z" fill="url(#w04-ice)"/>'+
    '<ellipse cx="180" cy="116" rx="77" ry="18" stroke="#cbf6ff" stroke-width="3" fill="#88cee4" fill-opacity=".7"/>'+
    '<path d="M116 83L129 234M248 81L235 231M125 251Q168 271 235 253" stroke="#e4f8fb" opacity=".79" stroke-width="5" fill="none"/>'+
    '<g stroke="#a7dcf9" fill="none" stroke-width="1.6"><circle cx="161" cy="166" r="6"/><circle cx="187" cy="223" r="4"/><circle cx="211" cy="154" r="3"/><circle cx="155" cy="186" r="3"/><circle cx="196" cy="178" r="5"/><circle cx="208" cy="203" r="2"/></g>';
  scenes['04b'] = ({root,screen}) => {
    const drinks = {c1:coffee,c2:tea,c3:water};
    root.classList.add('wc-set');
    const shelf = document.createElement('div');
    shelf.className = 'wc-shelf';
    shelf.setAttribute('role','group');
    shelf.setAttribute('aria-label','איזו מילה תבוא עכשיו?');
    root.append(shelf);
    const choices = [];
    for (const source of screen.querySelectorAll('.cands .cd')) {
      const key = Object.keys(drinks).find(k => source.classList.contains(k));
      const drink = document.createElement('button');
      drink.type='button';
      drink.className='wc-drink';
      drink.dataset.drink=key;
      drink.setAttribute('aria-pressed','false');
      drink.innerHTML='<svg viewBox="0 0 360 310" aria-hidden="true" data-ambient="1">'+drinks[key]+'</svg><span class="wc-label"></span><span class="wc-level" aria-hidden="true"></span>';
      drink.querySelector('.wc-label').textContent=source.querySelector('.cw2').textContent;
      drink.style.setProperty('--wc-p',source.querySelector('i').style.getPropertyValue('--w'));
      drink.addEventListener('click', event => {
        event.stopPropagation();
        if(drink.disabled)return;
        choices.forEach(b=>b.setAttribute('aria-pressed',String(b===drink)));
        drink.blur();
      });
      drink.addEventListener('keydown', event => {
        if(event.key===' '||event.key==='Enter')event.stopPropagation();
      });
      for(const event of ['pointerdown','pointerup','touchstart','touchend'])
        drink.addEventListener(event,e=>e.stopPropagation());
      choices.push(drink);
      shelf.append(drink);
    }
    const hint=document.createElement('div');
    hint.className='wc-hint';
    hint.textContent=screen.querySelector('.cmk').textContent;
    root.append(hint);
    return {
      step(k) {
        screen.dataset.cafe=String(k);
        root.hidden=k>=2;
        choices.forEach(b=>{
          b.disabled=k!==0;
          b.setAttribute('aria-pressed','false');
        });
      },
      destroy() { delete screen.dataset.cafe; }
    };
  };
})();
