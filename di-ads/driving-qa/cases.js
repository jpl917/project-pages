'use strict';
const measurements = [
  {
    "k": 29,
    "ma": "CHANGE_LANE_RIGHT,DECELERATE",
    "coc": "Adjust speed to find a gap for a right lane change because the black sedan in the right adjacent lane is blocking the target lane.",
    "speeds": [
      35.5,
      34.7,
      33.9,
      32.8,
      31.8,
      30.6,
      29.2,
      27.2,
      24.8,
      23.2,
      22.2,
      21.5,
      20.8,
      20.3,
      20.2,
      20.8,
      21.5
    ],
    "h": [
      0,
      27,
      27,
      0
    ],
    "g": [
      1.29,
      0,
      0,
      0.89
    ],
    "times": [
      null,
      3.7,
      3.7,
      null
    ]
  },
  {
    "k": 10,
    "ma": "TURN_LEFT,DECELERATE",
    "coc": "Turn left at the intersection while adapting speed for the turn and yielding to the pedestrian crossing the road.",
    "speeds": [
      27.3,
      25.4,
      23.2,
      21,
      19.3,
      17.9,
      16.4,
      15.4,
      14.4,
      13.5,
      12.5,
      11.5,
      10.4,
      9.2,
      8.2,
      7.6,
      7.1
    ],
    "h": [
      0,
      27,
      0,
      0
    ],
    "g": [
      7.39,
      0,
      0.76,
      6.27
    ],
    "times": [
      null,
      4.68,
      null,
      null
    ]
  },
  {
    "k": 34,
    "ma": "FOLLOW_LANE,DECELERATE",
    "coc": "Decelerate to maintain a safe distance from the lead vehicle ahead.",
    "speeds": [
      18.2,
      16.9,
      15.4,
      14.1,
      13.2,
      12.4,
      11.5,
      10.7,
      9.8,
      8.5,
      7,
      6,
      5.8,
      7.2,
      8.8,
      10.6,
      12.1
    ],
    "h": [
      0,
      0,
      0,
      0
    ],
    "g": [
      9.01,
      4.88,
      4.79,
      9.02
    ],
    "times": [
      null,
      null,
      null,
      null
    ]
  }
];
const notes = [
  {title:"准备向右变道时，减速起了什么作用？",
   text:"模型把调速归因于右侧黑色轿车占据目标车道，需要寻找变道空隙。",
   read:"匀速直行与维持转率都在约 3.70 秒出现重叠。仅复现实测行程也能消除这次重叠，支持减速有帮助。推演选中的是前方投影点附近的车，不能直接认定它就是 CoC 提到的右侧轿车。",
   qa:[
    ["视觉约束","如果前方黑色轿车急刹，什么限制向左避让？","模型识别到左侧连续的中央隔离设施，限制向左变道。"],
    ["动作预测","自车正进行什么动作，未来 2 秒最低车速是多少？","自车正在向右变道，最低采样车速为 24.8 km/h。"],
    ["冲突判断","保持速度和航向，5 秒内会接触画面坐标 (503, 528) 附近的车吗？","27 组设置都出现几何重叠，实测路径在相同设置下均保持分离。"],
    ["速度对照","如果沿原方向走，只复现实测行程呢？","所有测试设置下都没有重叠，说明速度调整可能起了作用。"]]},
  {title:"左转遇到行人，直行假设会改变判断吗？",
   text:"模型描述自车在路口左转，调整速度并让横穿的行人先行。",
   read:"只改变自车航向假设，重叠次数就从 27 降到 0。因而“匀速直行有冲突”不能推导出“不刹车一定撞人”。保持近期转率时，基准最小间距仅 0.76 米。",
   qa:[
    ["视觉定位","最后一帧中，蓝色公交车在自车什么位置？","模型将它定位在左侧相邻车道，车尾出现在画面左缘。"],
    ["动作预测","当前是什么动作，2 秒后车速有多高？","自车左转，2 秒后的车速为 14.4 km/h。"],
    ["冲突判断","若自车保持当前速度和航向，5 秒内与 (511, 512) 附近的行人有冲突吗？","固定行人记录轨迹后，27 组设置均出现重叠，实测自车路径均未重叠。"],
    ["速度对照","如果不转向，只复现实测行程呢？","27 组重叠都消失，结果支持调速有助于降低对这个目标的风险。"]]},
  {title:"跟车减速，能证明原来一定会追尾吗？",
   text:"模型把减速解释为与前车保持安全距离。",
   read:"两种匀速方案都没有重叠。实测路径的最小间距更大，但本次回放不能证明不刹车就会碰撞。此类对照能把“提高余量”和“避免接触”分开。",
   qa:[
    ["视觉定位","最后一帧中的白色厢式车在哪里？","模型将它定位在自车同车道正前方。"],
    ["动作预测","自车怎样行驶，未来两秒车速如何变化？","自车沿车道行驶，1 秒和 2 秒后的速度分别为 11.5 和 9.8 km/h。"],
    ["冲突判断","保持速度与航向，5 秒内会与 (405, 503) 附近的车辆重叠吗？","没有一组出现重叠，但这无法说明与其他交通参与者之间的间距。"],
    ["反例辨析","这次减速能证明不刹车就一定会撞上该车吗？","不能。两种匀速推演都保持分离，驾驶员还可能在应对其他风险或不确定性。"]]}
];
const $ = id => document.getElementById(id);
for (const id of ["full","past"]) $(id).innerHTML="<i></i>".repeat(16);
const buttons = [...document.querySelectorAll(".switch button")];
let current=0;
const X = i => 34+i*25;
function graph(){
 const s=measurements[current].speeds, i=Number($("moment").value), t=(i-4)/2;
 const max=Math.ceil(Math.max(...s)/8)*8, Y=v=>190-160*v/max;
 const value=(t>0?"+":"")+t+" s · "+s[i].toFixed(1)+" km/h";
 $("readout").textContent=value;
 $("moment").setAttribute("aria-valuetext",value);
 let svg='<rect x="34" y="30" width="100" height="160" fill="#ddefe6"/>';
 for(let j=0;j<=4;j++){
  const y=190-40*j;
  svg+='<path d="M34 '+y+'H434" stroke="#c9dbd2"/><text x="25" text-anchor="end" y="'+(y+5)+'" fill="#48655e" font-size="14">'+max*j/4+'</text>';
 }
 svg+='<path d="M134 15V190" stroke="#c16228" stroke-dasharray="4 3"/><polyline stroke="#08705d" stroke-width="3" fill="none" points="'+s.map((v,n)=>X(n)+","+Y(v)).join(" ")+'"/>';
 svg+=s.map((v,n)=>'<circle cx="'+X(n)+'" cy="'+Y(v)+'" r="'+(n===i?6:3)+'" fill="'+(n===i?"#bd511b":"#08705d")+'"/>').join("");
 for(let n=0;n<=16;n+=4)svg+='<text x="'+X(n)+'" y="211" font-size="14" fill="#48655e" text-anchor="middle">'+((n-4)/2)+'s</text>';
 $("graph").innerHTML=svg;
}
function show(index){
 current=index;
 const d=measurements[index], note=notes[index];
 buttons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
 $("meta").textContent="第 "+d.k+" 帧　/　"+d.ma.replace(",", " + ");
 $("scenario").textContent=note.title;
 $("trigger").textContent=[
  "关键帧 [6, 24, 29, 41]。第 29 帧由直行切换到右变道，减速已在进行，取列表中第 3 条 CoC。",
  "关键帧 [10, 31]。第 10 帧由直行切换到左转，下一帧仍在左转，取第 1 条 CoC。",
  "关键帧 [4, 34, 40]。第 34 帧由保持速度切换到减速，横向仍为跟车道行驶，取第 2 条 CoC。"
 ][index];
 $("english").textContent=d.coc; $("chinese").textContent=note.text;
 $("reading").textContent=note.read;
 $("moment").value=4;graph();
 $("matrix").innerHTML="<b>自车运动</b><b>最小间距</b><b>首次重叠</b><b>重叠组数</b>"+
 ["实测轨迹","匀速直行","匀速保转率","仅复现行程"].map((v,i)=>
  "<span>"+v+"</span><span>"+d.g[i].toFixed(2)+" m</span><span>"+(d.times[i]===null?"未发生":d.times[i].toFixed(2)+" s")+'</span><span class="'+(d.h[i]?"hit":"")+'">'+d.h[i]+" / 27</span>").join("");
 $("questions").innerHTML=note.qa.map(([kind,q,a])=>'<div class="pair"><em>'+kind+'</em><div><b>'+q+'</b><p>'+a+'</p></div></div>').join("");
}
buttons.forEach((b,i)=>b.onclick=()=>show(i));
$("moment").oninput=graph;
$("anchor").onclick=()=>{$("moment").value=4;graph()};
show(0);
