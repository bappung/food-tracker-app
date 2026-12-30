// "ประกอบจาน": add up what was actually eaten, and keep regular plates for one tap.
// Unit values: Siriraj Diabetes Center food exchange list (2015)
// https://www.si.mahidol.ac.th/th/division/diabetes/admin/knowledges_files/11_44_1.pdf
// Not from that list: pork belly (counted as high-fat meat, likely low) and som tam (general website).
(() => {
  const PARTS = {
    rice:    ['ข้าวสวย', '1 ทัพพี', 80],
    sticky:  ['ข้าวเหนียว', 'ครึ่งทัพพี', 80],
    noodle:  ['เส้น', '1 ทัพพี', 80],
    egg:     ['ไข่', '1 ฟอง', 75],
    oil:     ['น้ำมันทอด/ผัด', '1 ช้อนชา', 45],
    seafood: ['กุ้ง, ปลา', '2 ช้อนกินข้าว', 35],
    pork:    ['หมูเนื้อแดง, อกไก่, ลูกชิ้น', '2 ช้อนกินข้าว', 55],
    belly:   ['หมูสามชั้น (ค่าประมาณ)', '2 ช้อนกินข้าว', 100],
    sausage: ['ไส้กรอก, เบคอน', '2 ช้อนกินข้าว', 100],
    veg:     ['ผัก เช่น คะน้า ถั่วงอก', '1 ทัพพีสุก', 25],
    somtam:  ['ส้มตำไทย (ค่าจากเว็บทั่วไป)', '1 จาน', 240],
  };
  const PLATES = {
    'ข้าวไข่ดาว': { rice:2, egg:1, oil:2 },
    'ก๋วยเตี๋ยวเรือ': { noodle:1, pork:1 },
    'หมูกระทะ': { pork:0, belly:0, seafood:0, sausage:0, egg:0, veg:0, noodle:0, rice:0 },
    'ส้มตำ': { somtam:1, sticky:0, pork:0 },
    'จานอื่น': Object.fromEntries(Object.keys(PARTS).map(k => [k, 0])),
  };
  let plate = 'ข้าวไข่ดาว', counts = {};

  const sum = () => Object.entries(counts).reduce((s, [k, n]) => s + PARTS[k][2] * n, 0);
  const button = (text, onclick, label) => {
    const b = el('button', text);
    b.type = 'button';
    b.onclick = onclick;
    if (label) b.setAttribute('aria-label', label);
    return b;
  };
  const record = (name, kcal) => {
    (data.days[dateKey()] ||= []).push({ meal: $('meal').value, name, kcal });
    save(); render(); show('today');
  };
  const total = () => { $('composeTotal').textContent = `รวม ${fmt(sum())} kcal`; };

  function draw() {
    $('plates').replaceChildren(...Object.keys(PLATES).map(name => {
      const b = button(name, () => choose(name));
      b.setAttribute('aria-pressed', name === plate);
      return b;
    }));
    $('parts').replaceChildren(...Object.keys(counts).map(key => {
      const [name, unit, kcal] = PARTS[key];
      const row = el('div', '');
      row.className = 'part';
      const text = el('span', name);
      text.append(el('small', `${unit} = ${kcal} kcal`));
      const count = el('b', counts[key]);
      const step = by => () => { counts[key] = Math.max(0, counts[key] + by); count.textContent = counts[key]; total(); };
      row.append(text, button('−', step(-1), `ลด ${name}`), count, button('+', step(1), `เพิ่ม ${name}`));
      return row;
    }));
    total();
  }

  function choose(name) {
    plate = name;
    counts = { ...PLATES[name] };
    $('plateName').value = name === 'จานอื่น' ? '' : name;
    $('composeNote').textContent = '';
    draw();
  }

  function drawFavs() {
    const favs = data.favs || [];
    $('favsBox').hidden = !favs.length;
    $('favs').replaceChildren(...favs.map((fav, i) => {
      const row = el('div', '');
      row.className = 'fav';
      row.append(
        button(`${fav.name} ${fmt(fav.kcal)} kcal`, () => record(fav.name, fav.kcal)),
        button('ลบ', () => { favs.splice(i, 1); save(); drawFavs(); }, `ลบจานประจำ ${fav.name}`));
      return row;
    }));
  }

  const current = () => {
    const name = $('plateName').value.trim(), kcal = sum();
    $('composeNote').textContent = !name ? 'ตั้งชื่อจานก่อน' : !kcal ? 'กด + เลือกของที่กินก่อน' : '';
    return name && kcal ? { name, kcal } : null;
  };

  $('composeAdd').onclick = () => { const p = current(); if (p) { record(p.name, p.kcal); choose(plate); } };
  $('composeKeep').onclick = () => {
    const p = current();
    if (!p) return;
    data.favs = [...(data.favs || []).filter(f => f.name !== p.name), p];
    save(); drawFavs();
    $('composeNote').textContent = 'เก็บเป็นจานประจำแล้ว';
  };
  $('mode').onclick = e => {
    const mode = e.target.dataset.mode;
    if (!mode) return;
    for (const b of $('mode').children) b.setAttribute('aria-pressed', b === e.target);
    // a disabled fieldset also stops its required fields blocking anything
    $('searchBox').disabled = $('searchBox').hidden = mode !== 'search';
    $('composeBox').hidden = mode !== 'compose';
  };

  choose(plate);
  drawFavs();
})();
