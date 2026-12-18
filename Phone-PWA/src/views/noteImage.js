import {store} from '../store/db.js';
import {openModal,showToast} from '../utils/helpers.js';

export function editNoteImage(img,block,save,recognize) {
  if (!img?.naturalWidth) return showToast('Дождитесь загрузки изображения');
  openModal((sheet,close)=>{
    sheet.classList.add('notebook-dialog','image-dialog');
    sheet.innerHTML=`<div class="study-heading"><h3>Разметка снимка</h3><button class="btn btn-soft btn-sm" data-cancel>Отмена</button></div>
      <div class="nb-row"><select class="ege-input" style="width:auto" aria-label="Инструмент">
        <option value="pen">Перо</option><option value="arrow">Стрелка</option><option value="rect">Рамка</option>
        <option value="text">Подпись</option><option value="crop">Обрезать</option><option value="mask">Скрыть при повторении</option></select>
        <input type="color" value="#eb394b" aria-label="Цвет"><button class="btn btn-soft btn-sm" data-undo>↶ Отменить</button></div>
      <input class="ege-input" type="text" placeholder="Текст подписи" hidden>
      <small>Проведите по снимку. Для подписи коснитесь нужной точки. Рамки с пунктиром станут пропусками.</small>
      <canvas></canvas><div class="nb-row"><button class="btn btn-primary btn-sm" data-save>Сохранить</button>
      <button class="btn btn-soft-blue btn-sm" data-ocr>✦ Распознать оригинал</button>
      <button class="btn btn-soft btn-sm" data-clear>Убрать маски</button></div>`;
    const get=s=>sheet.querySelector(s), canvas=get('canvas'), tool=get('select'), label=get('[type=text]');
    const bitmap=document.createElement('canvas');
    const scale=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight));
    bitmap.width=Math.max(1,Math.round(img.naturalWidth*scale));
    bitmap.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const base=bitmap.getContext('2d');
    base.fillStyle='#fff';base.fillRect(0,0,bitmap.width,bitmap.height);
    base.drawImage(img,0,0,bitmap.width,bitmap.height);
    let original;
    try {original=bitmap.toDataURL('image/jpeg',.88);}
    catch {close();return showToast('Загрузите изображение с устройства');}
    let masks=structuredClone(block.masks || []), stroke=null;
    const history=[];
    function remember(){
      if (history.length>=10) history.shift();
      history.push([base.getImageData(0,0,bitmap.width,bitmap.height),structuredClone(masks)]);
    }
    function draw(ctx,points) {
      const [x,y]=points[0], [u,v]=points.at(-1), w=u-x,h=v-y;
      const size=Math.max(2,bitmap.width/300);
      ctx.lineWidth=size; ctx.strokeStyle=ctx.fillStyle=get('[type=color]').value;
      ctx.lineCap=ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(x,y);
      switch(tool.value) {
        case 'pen': for(const p of points) ctx.lineTo(...p); break;
        case 'arrow': {
          const angle=Math.atan2(h,w);
          ctx.lineTo(u,v);
          for(const d of [-.5,.5]) {ctx.moveTo(u,v);ctx.lineTo(u-size*5*Math.cos(angle+d),v-size*5*Math.sin(angle+d));}
          break;
        }
        case 'text': ctx.font='bold '+Math.max(14,size*7)+'px sans-serif';ctx.fillText(label.value,x,y);return;
        default: ctx.rect(x,y,w,h);
      }
      ctx.stroke();
    }
    function paint(){
      canvas.width=bitmap.width;canvas.height=bitmap.height;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(bitmap,0,0);
      if(stroke) draw(ctx,stroke);
      ctx.strokeStyle='#007aff';ctx.lineWidth=2;ctx.setLineDash([6,4]);
      for(const [x,y,w,h] of masks) ctx.strokeRect(x*canvas.width,y*canvas.height,w*canvas.width,h*canvas.height);
      get('[data-undo]').disabled=!history.length;
    }
    const point=e=>{
      const r=canvas.getBoundingClientRect();
      return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*canvas.width,
        Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*canvas.height];
    };
    canvas.onpointerdown=e=>{
      if(!e.isPrimary) return;
      if(tool.value==='text' && !label.value.trim()) return label.focus();
      canvas.setPointerCapture(e.pointerId);stroke=[point(e)];paint();
    };
    canvas.onpointermove=e=>{if(stroke && e.isPrimary){stroke.push(point(e));paint();}};
    canvas.onpointercancel=()=>{stroke=null;paint();};
    canvas.onpointerup=e=>{
      if(!stroke || !e.isPrimary) return;
      const points=stroke;stroke=null;
      points.push(point(e));
      const [x,y]=points[0], [u,v]=points.at(-1);
      const left=Math.round(Math.min(x,u)),top=Math.round(Math.min(y,v)),
        w=Math.round(Math.abs(x-u)),h=Math.round(Math.abs(y-v));
      if(['crop','mask'].includes(tool.value) && (w<4 || h<4)) return paint();
      remember();
      if(tool.value==='crop'){
        const data=base.getImageData(left,top,w,h);
        masks=masks.map(([a,b,c,d])=>{
          const x=a*bitmap.width-left,y=b*bitmap.height-top;
          return [Math.max(0,x)/w,Math.max(0,y)/h,(Math.min(w,x+c*bitmap.width)-Math.max(0,x))/w,
            (Math.min(h,y+d*bitmap.height)-Math.max(0,y))/h];
        }).filter(m=>m[2]>0 && m[3]>0);
        bitmap.width=w;bitmap.height=h;base.putImageData(data,0,0);
      } else if(tool.value==='mask') masks.push([left/canvas.width,top/canvas.height,w/canvas.width,h/canvas.height]);
      else draw(base,points);
      paint();
    };
    get('[data-undo]').onclick=()=>{
      const [data,old]=history.pop();masks=old;
      bitmap.width=data.width;bitmap.height=data.height;base.putImageData(data,0,0);paint();
    };
    tool.onchange=()=>{label.hidden=tool.value!=='text';};
    get('[data-clear]').onclick=()=>{remember();masks=[];paint();};
    get('[data-cancel]').onclick=close;
    get('[data-ocr]').onclick=()=>{close();recognize(original);};
    get('[data-save]').onclick=async e=>{
      const button=e.currentTarget;
      button.disabled=true;
      try{
        const blob=await new Promise(resolve=>bitmap.toBlob(resolve,'image/png'));
        const mediaId=await store.saveImageFromFile(blob);
        if(sheet.isConnected){save({mediaId,masks});close();}
      }catch(err){showToast(err.message);button.disabled=false;}
    };
    paint();
  });
}
