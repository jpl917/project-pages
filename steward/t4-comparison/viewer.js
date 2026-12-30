const $=id=>document.getElementById(id), fmt=(x,n=2)=>Number(x).toFixed(n);
const opts=(el,items)=>el.innerHTML=items.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('');
const lines=(el,cells)=>el.insertAdjacentHTML('beforeend','<tr>'+cells.map(x=>'<td>'+x+'</td>').join('')+'</tr>');
const link=k=>'<button class="link" data-go="'+k+'">'+g[k].name+'</button>';
const t=$('task'),c=$('cam'),f=$('frame');
opts(t,Object.keys(g).map(k=>[k,g[k].name]));
for(const [k,v] of Object.entries(g)){
 const [a,b,d,e]=v.quality;
 lines($('speed'),[link(k),v.w+' × '+v.h+' · '+v.cameras.length,v.n,...v.fps.map(x=>fmt(x)),'<strong class="ratio '+(v.ratio<1?'slow':'')+'" style="--share:'+Math.min(v.ratio/12*100,100)+'%">'+fmt(v.ratio)+'×</strong>',...v.p95.map(x=>fmt(x))]);
 lines($('views'),[link(k),v.cameras.join(' / '),...v.per.map(row=>row.map(x=>fmt(x)).join(' / '))]);
 if(v.refs)lines($('quality'),[link(k),v.refs,fmt(a,4),fmt(d,4),fmt(b),fmt(e)]);
}
for(let row of Object.values(r).flat()) lines($('runs'),row.map((x,j)=>j===8?(x?'通过':'未通过'):j>2?fmt(x):x));
function reset(){
 const v=g[t.value];opts(c,v.cameras.map((s,i)=>[i,s]));opts(f,v.frames.map((n,i)=>[i,v.frames.length===1?'静态样本':'帧 '+n]));
 f.selectedIndex=({'rt159':2,'rt0':1,'rtclean':3,grasp:4,doors:3,libero:4,plus:2,transfer_cube:1,insertion:1})[t.value]||0;
 c.selectedIndex=t.value==='grasp'?2:0;show()
}
function show(){
 const v=g[t.value],i=+f.value,j=+c.value,x=v.ims[i*v.cameras.length+j],n=x.images.length;
 const caps=[[t.value.startsWith('rt')?'HDF5 专家示范':'参考图',v.w+' × '+v.h],['T4',v.refs?'SSIM '+fmt(x.score[0],4)+' · MAE '+fmt(x.score[1]):''],['ascend_render',v.refs?'SSIM '+fmt(x.score[2],4)+' · MAE '+fmt(x.score[3]):'']].slice(-n);
 $('images').style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';$('images').innerHTML='';
 x.images.forEach((src,id)=>{
 let fig=document.createElement('figure'),[name,info]=caps[id];fig.innerHTML='<figcaption><b>'+name+'</b><span>'+info+'</span></figcaption>';
 let img=new Image();img.width=v.w;img.height=v.h;img.src=src;img.alt=name+' · '+v.name;img.tabIndex=0;img.onclick=()=>{$('big').src=src;$('caption').textContent=img.alt+' · '+v.cameras[j]+' · '+x.i;$('zoom').showModal()};img.onkeydown=e=>{if(e.key==='Enter')img.click()};fig.append(img);$('images').append(fig)
 });
 const notes={rt159:'第 168 帧可检查臂上红色 X、白色外壳的高光和桌面阴影。',rt0:'包装上的浅色区域和桌面投影差异很大，注意还有部分杂物缺失。',rt184:'观察背景纹理、腕部视角的积木亮度和边缘。',rtclean:'ascend_render 的白桌偏灰，相机投影比参考图淡。',grasp:'腕部第 94 帧可比较大理石纹理比例与物体轮廓。',doors:'观察柜门内侧、把手与台面纹理。',libero:'主视与腕部的胜负不同，重点比较碗沿、木纹和夹爪明暗。',plus:'观察夹爪材质、碗内纹理和柜子把手边缘。',transfer_cube:'注意红色方块和后方机械臂投影，黑色背景会抬高整图 SSIM。',insertion:'比较顶视相机下机械臂的暗部与投影。','calvin-static-matched':'T4 整体偏暗。重建模型缺少指示灯状态。','ms3-demo-matched':'两种结果都与原图的桌面轮廓和木纹方向有明显差距。','ms3-matched':'单状态重复，关注材质亮度和轮廓。','bin-picking-v3':'单状态双相机，选择不同视角观察投影与物体接触。'};
 $('note').textContent=(notes[t.value]||'静态相机预览。')+(n===2?' 未提供可对齐参考图，两后端之间 SSIM 为 '+fmt(x.pair[0],4)+'，仅表示差异。':'');
 $('meta').textContent=v.w+' × '+v.h+'　·　'+v.cameras[j]+'平均耗时　T4 '+fmt(v.per[0][j])+' ms　/　ascend_render '+fmt(v.per[1][j])+' ms　·　整组 '+fmt(v.fps[0])+' → '+fmt(v.fps[1])+' FPS';
 $('back').disabled=!i;$('next').disabled=i>=v.frames.length-1;
}
t.onchange=reset;c.onchange=f.onchange=show;$('back').onclick=()=>{f.selectedIndex--;show()};$('next').onclick=()=>{f.selectedIndex++;show()};
$('close').onclick=()=>$('zoom').close();document.querySelectorAll('[data-go]').forEach(btn=>btn.onclick=()=>{t.value=btn.dataset.go;reset();$('gallery').scrollIntoView()});reset();
