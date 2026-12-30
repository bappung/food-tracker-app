// the six dishes: window.drawFood(percentOfTarget) eats today's plate
(() => {
const NS = 'http://www.w3.org/2000/svg';
const add = (parent, tag, attrs) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return parent.appendChild(node);
};
const bit = (parent, draw) => { const g = add(parent, 'g', { class:'bit' }); draw(g); return g; };

// boat noodles: noodles, greens, pork and meatballs
const food1 = document.getElementById('food1'), list1 = [];
for (const [x, y] of [[70,104],[100,114],[135,118],[170,116],[200,108],[112,96],[160,96]])
  list1.push(bit(food1, g => add(g, 'path', { d:`M${x} ${y}q10-14 20 0t20 0t18-4`, fill:'none', stroke:'#f2d98a', 'stroke-width':6, 'stroke-linecap':'round' })));
for (const [x, y] of [[92,90],[186,90],[214,102]])
  list1.push(bit(food1, g => add(g, 'path', { d:`M${x} ${y}q14-20 32-8q-10 18-32 8`, fill:'#4f9d4a' })));
for (const [x, y] of [[96,108],[140,102],[196,114]])
  list1.push(bit(food1, g => { add(g, 'circle', { cx:x, cy:y, r:12, fill:'#b98c6b' }); add(g, 'circle', { cx:x-4, cy:y-4, r:3, fill:'#d5ad8c' }); }));
for (const [x, y] of [[118,108],[164,108]])
  list1.push(bit(food1, g => add(g, 'rect', { x, y:y-6, width:24, height:12, rx:5, fill:'#8d4b34' })));

// papaya salad: shreds, tomatoes, long beans, chilli, peanuts
const food2 = document.getElementById('food2'), list2 = [];
for (let i = 0; i < 12; i++) {
  const x = 46 + (i % 6) * 22 + (i > 5 ? 8 : 0), y = i > 5 ? 160 : 144;
  list2.push(bit(food2, g => { for (const d of [0, 7, 14]) add(g, 'path', { d:`M${x-6} ${y+d-6}q14-14 30 ${d/2-4}`, fill:'none', stroke: d === 7 ? '#f0b457' : '#cfe39a', 'stroke-width':4, 'stroke-linecap':'round' }); }));
}
for (const [x, y] of [[62,140],[118,132],[164,152],[100,166]])
  list2.push(bit(food2, g => { add(g, 'circle', { cx:x, cy:y, r:11, fill:'#d63f2e' }); add(g, 'circle', { cx:x-3, cy:y-4, r:3, fill:'#f08a7c' }); }));
for (const [x, y] of [[74,156],[140,142]])
  list2.push(bit(food2, g => add(g, 'path', { d:`M${x} ${y}l34-12`, stroke:'#3f7d3a', 'stroke-width':7, 'stroke-linecap':'round' })));
for (const [x, y] of [[90,138],[150,166],[132,160]])
  list2.push(bit(food2, g => { for (const d of [0, 10, 5]) add(g, 'circle', { cx:x+d, cy:y + (d === 5 ? 7 : 0), r:4, fill:'#c99a55' }); }));

// eat in a mixed order so each kind shrinks together
const mixed = list => list.map((n, i) => [n, (i * 7) % list.length]).sort((a, b) => a[1] - b[1]).map(p => p[0]);
const lists = [mixed(list1), mixed(list2)];

// plate dishes share one plate; each list is in the order it gets eaten
for (const fig of document.querySelectorAll('figure[data-plate]')) {
  const n = fig.dataset.plate, rim = fig.dataset.rim;
  fig.innerHTML = `<svg viewBox="0 0 300 230" role="img" aria-label="${fig.dataset.name}">
    <mask id="plate${n}"><rect width="300" height="230" fill="white"/><path class="bite" fill="black" d="M52 101L43 121L61 127L37 137L53 147L36 168L0 190L0 80L52 80Z"/></mask>
    <g mask="url(#plate${n})"><ellipse cx="150" cy="140" rx="130" ry="56" fill="${rim}"/><ellipse cx="150" cy="133" rx="112" ry="43" fill="#e8eef0"/></g>
    <g class="food"></g>
    <g fill="#fff"><circle cx="124" cy="183" r="5"/><circle cx="176" cy="183" r="5"/></g>
    <path class="mouth" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" transform="translate(150 187) scale(.6)"/>
    <g class="broken" fill="#fbf8f0" stroke="#2b221c" stroke-width="2"><path d="M52 103L43 121L61 127L37 137L53 147L36 167M53 147L66 153L60 163L72 170" fill="none"/><path d="M20 196l20 2-12 14Z"/><path d="M48 208l15-4-4 14Z"/></g>
  </svg><figcaption>${fig.dataset.name}</figcaption><p class="say"></p>`;
}
const foodOf = n => document.querySelector(`figure[data-plate="${n}"] .food`);
// steamed rice: one heap covered in grains, shrinking toward its base as it is eaten
const mounds = [];
const mound = (parent, cx, base, half, height, fill) => {
  const g = add(parent, 'g', {});
  add(g, 'path', { d:`M${cx-half} ${base}C${cx-half} ${base-height*.75} ${cx-half*.55} ${base-height} ${cx} ${base-height}S${cx+half} ${base-height*.75} ${cx+half} ${base}Q${cx} ${base+10} ${cx-half} ${base}Z`, fill, stroke:'#cdbf9f', 'stroke-width':2 });
  for (let i = 0; i < 70; i++) {
    const angle = i * 2.4, radius = Math.sqrt(i / 70);
    const x = cx + Math.cos(angle) * radius * half * .9;
    const y = base - height * .45 + Math.sin(angle) * radius * height * .5;
    add(g, 'ellipse', { cx:x, cy:y, rx:4.5, ry:2.2, fill, stroke:'#cbb98f', 'stroke-width':1, transform:`rotate(${i * 47 % 180} ${x} ${y})` });
  }
  mounds.push({ g, cx, base });
};
const egg = (parent, x, y) => bit(parent, g => {
  add(g, 'path', { d:`M${x-34} ${y}c-4-22 24-30 40-22c22-6 38 12 28 26c2 18-28 26-42 16c-18 4-30-6-26-20Z`, fill:'#fff', stroke:'#c98f45', 'stroke-width':3 });
  add(g, 'circle', { cx:x, cy:y-2, r:14, fill:'#ffb000' });
  add(g, 'circle', { cx:x-4, cy:y-6, r:4, fill:'#ffd866' });
});
// 1. rice bowl with a fried egg on top; the egg sinks with the rice and goes last
const bowlFood = document.getElementById('bowlfood');
mound(bowlFood, 150, 126, 100, 82, '#fffdf6');
const eggSink = add(bowlFood, 'g', {});
lists.push([egg(eggSink, 150, 62)]);

// 2. basil chicken beside the rice, egg last
mound(foodOf(2), 108, 158, 56, 62, '#fffdf6');
const k2 = [[168,140],[194,148],[220,138],[180,158],[208,160],[190,128]].map(([x, y], i) => bit(foodOf(2), g => {
  for (const [dx, dy] of [[0,0],[12,4],[5,-8],[-8,5]]) add(g, 'circle', { cx:x+dx, cy:y+dy, r:8, fill: dx === 5 ? '#b5703a' : '#8d4b25' });
  if (i % 2) add(g, 'path', { d:`M${x-4} ${y-4}q10-18 26-6q-8 14-26 6`, fill:'#2f7d3a' });
  else add(g, 'path', { d:`M${x} ${y-2}l14 6`, stroke:'#e03a24', 'stroke-width':5, 'stroke-linecap':'round' });
}));
lists.push([...k2, egg(foodOf(2), 180, 102)]);

// 3. chicken rice: a dome of yellow rice, sliced boiled chicken with skin, cucumber, sauce cup
mound(foodOf(3), 100, 156, 54, 74, '#f8df8e');
const cucumber = [[72,158],[90,164],[109,167]].map(([x, y]) => bit(foodOf(3), g => {
  add(g, 'circle', { cx:x, cy:y, r:12, fill:'#e4f3c4', stroke:'#3f7d3a', 'stroke-width':4 });
  for (const [dx, dy] of [[-3,0],[3,-3],[2,4]]) add(g, 'circle', { cx:x+dx, cy:y+dy, r:1.6, fill:'#9bbf6a' });
}));
const chicken = [0,1,2,3,4].map(i => bit(foodOf(3), g => {
  const x = 130 + i * 19, y = 108 + i * 5;
  add(g, 'path', { d:`M${x} ${y+8}q10-14 24-6l8 40q-10 12-24 6Z`, fill:'#fff6e6', stroke:'#a9762c', 'stroke-width':2.5, 'stroke-linejoin':'round' });
  add(g, 'path', { d:`M${x} ${y+8}q10-14 24-6`, fill:'none', stroke:'#eaa93a', 'stroke-width':9, 'stroke-linecap':'round' });
  add(g, 'path', { d:`M${x+9} ${y+18}l5 22M${x+17} ${y+17}l5 22`, stroke:'#e8d3ae', 'stroke-width':2, 'stroke-linecap':'round' });
}));
const coriander = bit(foodOf(3), g => {
  add(g, 'path', { d:'M186 112q8-6 6-20', fill:'none', stroke:'#2f7d3a', 'stroke-width':3 });
  for (const [x, y] of [[192,90],[183,94],[199,97],[190,101]]) add(g, 'circle', { cx:x, cy:y, r:6, fill:'#3f9a45' });
});
const sauce = bit(foodOf(3), g => {
  add(g, 'ellipse', { cx:244, cy:112, rx:28, ry:17, fill:'#fff', stroke:'#1f8a63', 'stroke-width':4 });
  add(g, 'ellipse', { cx:244, cy:112, rx:19, ry:10, fill:'#5a2a12' });
  for (const [x, y, c] of [[236,110,'#e03a24'],[249,108,'#e03a24'],[244,116,'#9bbf6a'],[255,113,'#e8c25a']]) add(g, 'circle', { cx:x, cy:y, r:2.6, fill:c });
});
lists.push([coriander, ...chicken.reverse(), ...cucumber, sauce]);

// 8. mookata: pork off the dome, greens from the moat
const food8 = document.getElementById('food8');
const greens = [[52,112],[68,132],[232,132],[100,142],[196,142]].map(([x, y]) => bit(food8, g => add(g, 'path', { d:`M${x-12} ${y}q8-20 26-8q-6 18-26 8`, fill:'#4f9d4a' })));
const pork = [[104,104],[136,90],[170,92],[196,108],[122,122],[160,120]].map(([x, y]) => bit(food8, g => {
  add(g, 'path', { d:`M${x-16} ${y-6}q18-10 32 2q-4 16-18 12q-14 4-14-14Z`, fill:'#f08f84', stroke:'#b9493f', 'stroke-width':2 });
  add(g, 'path', { d:`M${x-10} ${y-4}q10 6 20 2`, fill:'none', stroke:'#ffe3dc', 'stroke-width':4, 'stroke-linecap':'round' });
}));
lists.push([...mixed([...pork, ...greens])]);

window.drawFood = value => {
  const eaten = Math.min(value / 100, 1), over = value > 100;
  for (const list of lists) list.forEach((n, i) => n.classList.toggle('gone', i < Math.round(eaten * list.length)));
  document.getElementById('broth').setAttribute('transform', `translate(0 ${eaten * 66})`);
  document.getElementById('steam').style.opacity = over ? 0 : 1 - eaten;
  document.getElementById('sticky').setAttribute('transform', `translate(0 ${eaten * 44})`);
  for (const { g, cx, base } of mounds) {
    const tall = 1 - eaten, wide = 1 - eaten * .5;
    g.setAttribute('transform', `translate(${cx * (1 - wide)} ${base * (1 - tall)}) scale(${wide} ${tall})`);
    g.style.display = eaten >= 1 ? 'none' : '';
  }
  eggSink.setAttribute('transform', `translate(0 ${eaten * 60})`);
  const fire = 1 - eaten;
  document.getElementById('fire').setAttribute('transform', `translate(${150 * (1 - fire)} ${214 * (1 - fire)}) scale(${fire})`);
  document.getElementById('smoke').style.opacity = eaten >= 1 ? 1 : 0;
  document.getElementById('sticky').style.display = eaten >= 1 ? 'none' : '';
  const [mouth, say] = over ? ['M-16 4q5-8 10-1t11 0t11-1', 'ไออ้วนเอ๊ย แดกตะกละจัด']
    : eaten >= 1 ? ['M-16-4q16 22 32 0Z', 'เกลี้ยงพอดีเป้า']
    : eaten >= .5 ? ['M-14 0q14 10 28 0', 'เหลือครึ่งเดียวแล้ว']
    : ['M-14-2q14 16 28 0', 'เต็มๆ พร้อมกิน'];
  document.querySelectorAll('.mouth').forEach(n => n.setAttribute('d', mouth));
  document.querySelectorAll('.say').forEach(n => n.textContent = say);
  document.querySelectorAll('.bite, .broken').forEach(n => n.style.display = over ? '' : 'none');
}
})();
