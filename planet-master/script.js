/* =========================================================
   PLANET MASTER: Solar System Challenge — script.js
   ระบบเกมทั้งหมด: เปลี่ยนหน้า, 4 ด่าน, คะแนน, เวลา, คะแนนสูงสุด
   ========================================================= */
'use strict';

/* =========================================================
   ตั้งค่าตารางอันดับออนไลน์ (Google Sheets)
   วาง URL ของ Web App ที่ได้จาก Google Apps Script ไว้ในเครื่องหมายคำพูดด้านล่าง
   (ดูวิธีติดตั้งใน README.md) ถ้าเว้นว่าง จะใช้ตารางในเครื่องแทน
   ========================================================= */
// ลิงก์เว็บไซต์ของเกม (GitHub Pages) ใช้แนะนำผู้เล่นที่เปิดจากลิงก์ Claude ให้ไปเล่นที่ลิงก์ที่บันทึกคะแนนออนไลน์ได้
const PUBLIC_GAME_URL = 'https://patagwi.github.io/unslop/planet-master/';
const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbwl3YzmwvDPAKHDJXCn44PV1fl9T_wl0uBAuShzI1LN63uREGrjpKJHeN6NXS610ARy/exec';

/* ---------------------------------------------------------
   1) ข้อมูลดาวเคราะห์ (ค่าประมาณจาก NASA Planetary Fact Sheet / NASA Science)
   --------------------------------------------------------- */
const PLANETS = [
  {
    id: 'mercury', th: 'ดาวพุธ', en: 'Mercury',
    type: 'ดาวเคราะห์ชั้นใน · ดาวเคราะห์หิน',
    tag: 'เล็กที่สุดและใกล้ดวงอาทิตย์ที่สุด',
    diameter: '4,879 กม.', diameterNote: 'ประมาณ 0.38 เท่าของโลก — เล็กที่สุดในระบบสุริยะ',
    distance: '57.9 ล้าน กม.', distanceNote: 'ประมาณ 0.39 AU',
    temp: '−173 °C ถึง 427 °C', tempNote: 'อุณหภูมิพื้นผิว ช่วงกลางคืน–กลางวัน (เฉลี่ยราว 167 °C)',
    orbit: '88 วัน', orbitNote: 'เร็วที่สุดในบรรดาดาวเคราะห์ทั้งหมด',
    rotation: '58.6 วัน', rotationNote: 'คาบการหมุนรอบตัวเองเทียบกับดาวฤกษ์',
    atmosphere: 'แทบไม่มีบรรยากาศ มีเพียงชั้นเอกโซสเฟียร์ที่บางมาก ประกอบด้วยออกซิเจน โซเดียม ไฮโดรเจน ฮีเลียม และโพแทสเซียม จึงเก็บกักความร้อนไม่ได้',
    features: ['พื้นผิวเต็มไปด้วยหลุมอุกกาบาต คล้ายดวงจันทร์ของโลก', 'อุณหภูมิกลางวันและกลางคืนต่างกันมากที่สุดในระบบสุริยะ', 'ไม่มีดวงจันทร์บริวาร'],
    fact: 'หนึ่งวันสุริยะของดาวพุธ (ดวงอาทิตย์ขึ้นจนถึงขึ้นครั้งถัดไป) ยาวประมาณ 176 วันของโลก หรือนานเป็น 2 เท่าของ 1 ปีบนดาวพุธ'
  },
  {
    id: 'venus', th: 'ดาวศุกร์', en: 'Venus',
    type: 'ดาวเคราะห์ชั้นใน · ดาวเคราะห์หิน',
    tag: 'ร้อนที่สุด เพราะปรากฏการณ์เรือนกระจก',
    diameter: '12,104 กม.', diameterNote: 'ประมาณ 0.95 เท่าของโลก จึงถูกเรียกว่า “ฝาแฝดของโลก”',
    distance: '108.2 ล้าน กม.', distanceNote: 'ประมาณ 0.72 AU',
    temp: 'ประมาณ 464 °C', tempNote: 'อุณหภูมิพื้นผิวเฉลี่ย — สูงที่สุดในระบบสุริยะ',
    orbit: '224.7 วัน', orbitNote: '',
    rotation: '243 วัน', rotationNote: 'หมุนกลับทิศ (retrograde) สวนทางกับดาวเคราะห์ส่วนใหญ่',
    atmosphere: 'หนาแน่นมาก คาร์บอนไดออกไซด์ประมาณ 96.5% และไนโตรเจนราว 3.5% มีเมฆกรดซัลฟิวริก ความดันที่พื้นผิวสูงราว 92 เท่าของโลก',
    features: ['สว่างที่สุดบนท้องฟ้ารองจากดวงอาทิตย์และดวงจันทร์ (ดาวประกายพรึก/ดาวประจำเมือง)', 'ปรากฏการณ์เรือนกระจกรุนแรงจนร้อนกว่าดาวพุธ', 'ไม่มีดวงจันทร์บริวาร'],
    fact: 'ดาวศุกร์หมุนรอบตัวเอง 1 รอบ (243 วัน) นานกว่าโคจรรอบดวงอาทิตย์ 1 รอบ (224.7 วัน) และเพราะหมุนกลับทิศ ดวงอาทิตย์บนดาวศุกร์จึงขึ้นทางทิศตะวันตก'
  },
  {
    id: 'earth', th: 'โลก', en: 'Earth',
    type: 'ดาวเคราะห์ชั้นใน · ดาวเคราะห์หิน',
    tag: 'ดาวเคราะห์ดวงเดียวที่ทราบว่ามีสิ่งมีชีวิต',
    diameter: '12,756 กม.', diameterNote: 'ใหญ่ที่สุดในกลุ่มดาวเคราะห์หิน',
    distance: '149.6 ล้าน กม.', distanceNote: '1 AU (หน่วยดาราศาสตร์)',
    temp: 'ประมาณ 15 °C', tempNote: 'อุณหภูมิพื้นผิวเฉลี่ย',
    orbit: '365.25 วัน', orbitNote: '1 ปี',
    rotation: '23 ชม. 56 นาที', rotationNote: 'คาบการหมุนรอบตัวเองเทียบกับดาวฤกษ์ (1 วันสุริยะ = 24 ชม.)',
    atmosphere: 'ไนโตรเจนประมาณ 78% ออกซิเจนประมาณ 21% อาร์กอนราว 0.9% และแก๊สอื่น ๆ เช่น คาร์บอนไดออกไซด์ ไอน้ำ',
    features: ['มีน้ำในสถานะของเหลวปกคลุมพื้นผิวราว 71%', 'มีสนามแม่เหล็กช่วยป้องกันอนุภาคจากลมสุริยะ', 'มีดวงจันทร์บริวาร 1 ดวง'],
    fact: 'โลกเป็นดาวเคราะห์ที่มีความหนาแน่นเฉลี่ยมากที่สุดในระบบสุริยะ (ประมาณ 5.5 g/cm³)'
  },
  {
    id: 'mars', th: 'ดาวอังคาร', en: 'Mars',
    type: 'ดาวเคราะห์ชั้นใน · ดาวเคราะห์หิน',
    tag: 'ดาวเคราะห์สีแดงจากเหล็กออกไซด์',
    diameter: '6,792 กม.', diameterNote: 'ประมาณ 0.53 เท่าของโลก',
    distance: '227.9 ล้าน กม.', distanceNote: 'ประมาณ 1.52 AU',
    temp: 'ประมาณ −65 °C', tempNote: 'อุณหภูมิพื้นผิวเฉลี่ย',
    orbit: '687 วัน', orbitNote: 'ประมาณ 1.88 ปีของโลก',
    rotation: '24 ชม. 37 นาที', rotationNote: 'ใกล้เคียงกับโลกมาก',
    atmosphere: 'บางมาก ความดันประมาณ 0.6% ของโลก ส่วนใหญ่เป็นคาร์บอนไดออกไซด์ (ราว 95%) ที่เหลือเป็นไนโตรเจนและอาร์กอน',
    features: ['สีแดงเกิดจากเหล็กออกไซด์ (สนิมเหล็ก) ในฝุ่นและหิน', 'มีขั้วน้ำแข็งที่ประกอบด้วยน้ำแข็งและน้ำแข็งแห้ง (CO₂)', 'มีดวงจันทร์ 2 ดวง คือ โฟบอสและดีมอส'],
    fact: 'โอลิมปัส มอนส์ (Olympus Mons) บนดาวอังคาร สูงราว 22 กม. หรือประมาณ 2.5 เท่าของยอดเขาเอเวอเรสต์ เป็นภูเขาไฟที่ใหญ่ที่สุดเท่าที่รู้จักในระบบสุริยะ'
  },
  {
    id: 'jupiter', th: 'ดาวพฤหัสบดี', en: 'Jupiter',
    type: 'ดาวเคราะห์ชั้นนอก · ดาวเคราะห์แก๊สยักษ์',
    tag: 'ใหญ่ที่สุดและมวลมากที่สุด',
    diameter: '142,984 กม.', diameterNote: 'ประมาณ 11.2 เท่าของโลก — ใหญ่ที่สุดในระบบสุริยะ',
    distance: '778.5 ล้าน กม.', distanceNote: 'ประมาณ 5.2 AU',
    temp: 'ประมาณ −110 °C', tempNote: 'อุณหภูมิเฉลี่ยที่ระดับความดันบรรยากาศ 1 บาร์ (ไม่มีพื้นผิวแข็ง)',
    orbit: '11.86 ปี', orbitNote: 'ประมาณ 4,331 วันของโลก',
    rotation: '9 ชม. 56 นาที', rotationNote: 'หมุนรอบตัวเองเร็วที่สุดในระบบสุริยะ',
    atmosphere: 'ไฮโดรเจนประมาณ 90% และฮีเลียมประมาณ 10% มีมีเทน แอมโมเนีย และไอน้ำเล็กน้อย เมฆเป็นแถบสีสลับกัน',
    features: ['มวลมากกว่าดาวเคราะห์ดวงอื่นทั้งหมดรวมกันราว 2.5 เท่า', 'จุดแดงใหญ่ (Great Red Spot) คือพายุขนาดใหญ่กว่าโลก', 'มีดวงจันทร์กาลิเลียน 4 ดวง: ไอโอ ยูโรปา แกนีมีด คัลลิสโต'],
    fact: 'แกนีมีด ดวงจันทร์ของดาวพฤหัสบดี เป็นดวงจันทร์ที่ใหญ่ที่สุดในระบบสุริยะ มีขนาดใหญ่กว่าดาวพุธเสียอีก'
  },
  {
    id: 'saturn', th: 'ดาวเสาร์', en: 'Saturn',
    type: 'ดาวเคราะห์ชั้นนอก · ดาวเคราะห์แก๊สยักษ์',
    tag: 'ระบบวงแหวนเด่นชัดที่สุด',
    diameter: '120,536 กม.', diameterNote: 'ประมาณ 9.4 เท่าของโลก — ใหญ่เป็นอันดับ 2',
    distance: '1,432 ล้าน กม.', distanceNote: 'ประมาณ 9.6 AU',
    temp: 'ประมาณ −140 °C', tempNote: 'อุณหภูมิเฉลี่ยที่ระดับความดันบรรยากาศ 1 บาร์ (ไม่มีพื้นผิวแข็ง)',
    orbit: '29.4 ปี', orbitNote: 'ประมาณ 10,747 วันของโลก',
    rotation: 'ประมาณ 10.7 ชม.', rotationNote: '',
    atmosphere: 'ไฮโดรเจนประมาณ 96% และฮีเลียมประมาณ 3% มีมีเทนและแอมโมเนียเล็กน้อย',
    features: ['วงแหวนประกอบด้วยก้อนน้ำแข็งและหินจำนวนมหาศาล', 'ไททัน ดวงจันทร์ใหญ่ที่สุดของดาวเสาร์ มีบรรยากาศหนาแน่น', 'มีดวงจันทร์บริวารจำนวนมาก'],
    fact: 'ดาวเสาร์มีความหนาแน่นเฉลี่ยประมาณ 0.69 g/cm³ น้อยกว่าน้ำ (1 g/cm³) และน้อยที่สุดในบรรดาดาวเคราะห์ทั้ง 8 ดวง'
  },
  {
    id: 'uranus', th: 'ดาวยูเรนัส', en: 'Uranus',
    type: 'ดาวเคราะห์ชั้นนอก · ดาวเคราะห์น้ำแข็งยักษ์',
    tag: 'แกนหมุนเอียงเกือบ 98°',
    diameter: '51,118 กม.', diameterNote: 'ประมาณ 4 เท่าของโลก',
    distance: '2,867 ล้าน กม.', distanceNote: 'ประมาณ 19.2 AU',
    temp: 'ประมาณ −195 °C', tempNote: 'อุณหภูมิเฉลี่ยที่ระดับความดันบรรยากาศ 1 บาร์ (ไม่มีพื้นผิวแข็ง)',
    orbit: '84 ปี', orbitNote: 'ประมาณ 30,589 วันของโลก',
    rotation: 'ประมาณ 17.2 ชม.', rotationNote: 'หมุนกลับทิศ (retrograde)',
    atmosphere: 'ไฮโดรเจนประมาณ 83% ฮีเลียมประมาณ 15% และมีเทนราว 2% มีเทนดูดกลืนแสงสีแดง ทำให้มองเห็นเป็นสีฟ้าอมเขียว',
    features: ['ภายในมีสารประเภท “น้ำแข็ง” เช่น น้ำ แอมโมเนีย มีเทน ในสัดส่วนสูง', 'แกนหมุนเอียงเกือบ 98° ดูเหมือนกลิ้งไปตามวงโคจร', 'มีวงแหวนบาง ๆ 13 วง'],
    fact: 'เพราะแกนเอียงมาก แต่ละขั้วของดาวยูเรนัสจะได้รับแสงอาทิตย์ต่อเนื่องราว 42 ปี และอยู่ในความมืดอีกราว 42 ปี'
  },
  {
    id: 'neptune', th: 'ดาวเนปจูน', en: 'Neptune',
    type: 'ดาวเคราะห์ชั้นนอก · ดาวเคราะห์น้ำแข็งยักษ์',
    tag: 'ไกลดวงอาทิตย์ที่สุด ลมแรงที่สุด',
    diameter: '49,528 กม.', diameterNote: 'ประมาณ 3.9 เท่าของโลก',
    distance: '4,515 ล้าน กม.', distanceNote: 'ประมาณ 30.1 AU — ไกลที่สุดในบรรดาดาวเคราะห์',
    temp: 'ประมาณ −200 °C', tempNote: 'อุณหภูมิเฉลี่ยที่ระดับความดันบรรยากาศ 1 บาร์ (ไม่มีพื้นผิวแข็ง)',
    orbit: '164.8 ปี', orbitNote: 'ประมาณ 60,190 วันของโลก',
    rotation: 'ประมาณ 16.1 ชม.', rotationNote: '',
    atmosphere: 'ไฮโดรเจนประมาณ 80% ฮีเลียมประมาณ 19% และมีเทนราว 1.5% ทำให้มีสีน้ำเงินเข้ม',
    features: ['มีลมแรงที่สุดในระบบสุริยะ เร็วกว่า 2,000 กม./ชม.', 'เป็นดาวเคราะห์น้ำแข็งยักษ์เช่นเดียวกับดาวยูเรนัส', 'ดวงจันทร์ไทรทันโคจรสวนทิศการหมุนของดาวเนปจูน'],
    fact: 'ดาวเนปจูนถูกค้นพบในปี ค.ศ. 1846 จากการคำนวณทางคณิตศาสตร์ก่อนจะสังเกตเห็นด้วยกล้องโทรทรรศน์ และโคจรครบรอบดวงอาทิตย์รอบแรกนับจากการค้นพบในปี ค.ศ. 2011'
  }
];
const PLANET_BY_ID = Object.fromEntries(PLANETS.map(p => [p.id, p]));
const CORRECT_ORDER = PLANETS.map(p => p.id);

/* ---------------------------------------------------------
   2) ข้อมูลด่านที่ 2: จับคู่คุณสมบัติ (8 ข้อ × 2.5 คะแนน = 20)
   --------------------------------------------------------- */
const MATCH_ITEMS = [
  { id: 'm1', planet: 'venus', text: 'มีอุณหภูมิพื้นผิวเฉลี่ยสูงที่สุดในระบบสุริยะ',
    explain: 'ดาวศุกร์ร้อนเฉลี่ยราว 464 °C เพราะบรรยากาศ CO₂ ที่หนาแน่นทำให้เกิดปรากฏการณ์เรือนกระจกรุนแรง' },
  { id: 'm2', planet: 'saturn', text: 'มีระบบวงแหวนที่เด่นชัดและมองเห็นได้ชัดที่สุด',
    explain: 'วงแหวนของดาวเสาร์ประกอบด้วยก้อนน้ำแข็งและหิน (ดาวแก๊สยักษ์และน้ำแข็งยักษ์ทุกดวงมีวงแหวน แต่ของดาวเสาร์เด่นที่สุด)' },
  { id: 'm3', planet: 'jupiter', text: 'มีขนาดใหญ่ที่สุดและมีมวลมากที่สุด',
    explain: 'ดาวพฤหัสบดีมีเส้นผ่านศูนย์กลางราว 11 เท่าของโลก และมีมวลราว 318 เท่าของโลก' },
  { id: 'm4', planet: 'earth', text: 'เป็นดาวเคราะห์ดวงเดียวที่ทราบว่ามีสิ่งมีชีวิตอาศัยอยู่',
    explain: 'โลกมีน้ำในสถานะของเหลวบนพื้นผิว บรรยากาศที่เหมาะสม และอยู่ในระยะที่อุณหภูมิเอื้อต่อสิ่งมีชีวิต' },
  { id: 'm5', planet: 'mars', text: 'ปรากฏเป็นสีแดงเด่นชัด เพราะมีเหล็กออกไซด์ปกคลุมพื้นผิว',
    explain: 'ฝุ่นและหินบนดาวอังคารมีเหล็กออกไซด์ (สนิมเหล็ก) จำนวนมาก จึงถูกเรียกว่า “ดาวเคราะห์สีแดง”' },
  { id: 'm6', planet: 'mercury', text: 'อยู่ใกล้ดวงอาทิตย์ที่สุด',
    explain: 'ดาวพุธอยู่ห่างดวงอาทิตย์เฉลี่ยประมาณ 57.9 ล้าน กม. (0.39 AU) และโคจรครบรอบเร็วที่สุดเพียง 88 วัน' },
  { id: 'm7', planet: 'uranus', text: 'ดาวเคราะห์น้ำแข็งยักษ์ที่แกนหมุนเอียงเกือบ 98° จนดูเหมือนกลิ้งไปตามวงโคจร',
    explain: 'ดาวยูเรนัสเป็นดาวเคราะห์น้ำแข็งยักษ์ และมีแกนเอียงมากที่สุด ทำให้ฤดูกาลรุนแรงและยาวนาน' },
  { id: 'm8', planet: 'neptune', text: 'อยู่ไกลจากดวงอาทิตย์ที่สุด',
    explain: 'ดาวเนปจูนอยู่ห่างดวงอาทิตย์เฉลี่ยราว 4,500 ล้าน กม. (30.1 AU) เป็นดาวเคราะห์ดวงนอกสุด' }
];

/* ---------------------------------------------------------
   3) คลังคำถามด่านที่ 3 (สุ่ม 10 ข้อ × 3 คะแนน = 30)
      answer = index ของตัวเลือกที่ถูก (ก่อนสุ่มตำแหน่ง)
   --------------------------------------------------------- */
const QUIZ_POOL = [
  { topic: 'ดาวเคราะห์ชั้นในและชั้นนอก',
    q: 'ข้อใดเป็นดาวเคราะห์ชั้นใน (Inner planets) ทั้งหมด',
    choices: ['ดาวพุธ ดาวศุกร์ โลก ดาวอังคาร', 'ดาวพุธ ดาวศุกร์ โลก ดาวพฤหัสบดี', 'โลก ดาวอังคาร ดาวพฤหัสบดี ดาวเสาร์', 'ดาวศุกร์ โลก ดาวอังคาร ดาวยูเรนัส'],
    answer: 0,
    explain: 'ดาวเคราะห์ชั้นในคือดาวเคราะห์ที่อยู่ภายในแถบดาวเคราะห์น้อย ได้แก่ ดาวพุธ ดาวศุกร์ โลก และดาวอังคาร ซึ่งเป็นดาวเคราะห์หินทั้งหมด ส่วนดาวพฤหัสบดีเป็นต้นไปคือดาวเคราะห์ชั้นนอก' },
  { topic: 'การหมุนรอบตัวเอง',
    q: 'การหมุนรอบตัวเอง (Rotation) ของโลกเป็นสาเหตุโดยตรงของปรากฏการณ์ใด',
    choices: ['การเกิดกลางวันและกลางคืน', 'การเกิดฤดูกาล', 'การเกิดข้างขึ้นข้างแรมของดวงจันทร์', 'การเกิดสุริยุปราคา'],
    answer: 0,
    explain: 'เมื่อโลกหมุนรอบตัวเอง ด้านที่หันเข้าหาดวงอาทิตย์เป็นกลางวัน ด้านตรงข้ามเป็นกลางคืน ส่วนฤดูกาลเกิดจากแกนโลกเอียงประมาณ 23.5° ร่วมกับการโคจรรอบดวงอาทิตย์' },
  { topic: 'การโคจรรอบดวงอาทิตย์',
    q: 'ดาวเคราะห์ดวงใดใช้เวลาโคจรรอบดวงอาทิตย์ครบ 1 รอบประมาณ 687 วันของโลก',
    choices: ['ดาวอังคาร', 'ดาวศุกร์', 'ดาวพุธ', 'ดาวพฤหัสบดี'],
    answer: 0,
    explain: 'ดาวอังคารมีคาบการโคจรประมาณ 687 วัน (ราว 1.88 ปีของโลก) ขณะที่ดาวพุธใช้ 88 วัน ดาวศุกร์ 224.7 วัน และดาวพฤหัสบดี 11.86 ปี' },
  { topic: 'การโคจรรอบดวงอาทิตย์',
    q: 'ดาวเคราะห์ดวงใดมีคาบการโคจรรอบดวงอาทิตย์สั้นที่สุด',
    choices: ['ดาวพุธ', 'ดาวศุกร์', 'โลก', 'ดาวเนปจูน'],
    answer: 0,
    explain: 'ดาวพุธอยู่ใกล้ดวงอาทิตย์ที่สุด เส้นทางโคจรสั้นที่สุดและเคลื่อนที่เร็วที่สุด จึงโคจรครบรอบในเวลาเพียงประมาณ 88 วัน' },
  { topic: 'แรงโน้มถ่วง',
    q: 'ดาวเคราะห์ดวงใดมีความเร่งโน้มถ่วงที่ “พื้นผิว” (หรือระดับยอดเมฆ) มากที่สุด',
    choices: ['ดาวพฤหัสบดี', 'โลก', 'ดาวเสาร์', 'ดาวอังคาร'],
    answer: 0,
    explain: 'ความเร่งโน้มถ่วง g = GM/R² ดาวพฤหัสบดีมีมวลมากถึงราว 318 เท่าของโลก จึงมี g ประมาณ 24.8 m/s² มากกว่าโลก (9.8 m/s²) ราว 2.5 เท่า ส่วนดาวเสาร์มี g ประมาณ 10.4 m/s² เพราะรัศมีใหญ่แต่มวลน้อยกว่ามาก' },
  { topic: 'อุณหภูมิของดาวเคราะห์',
    q: 'ดาวเคราะห์ดวงใดมีอุณหภูมิพื้นผิวเฉลี่ยสูงที่สุดในระบบสุริยะ',
    choices: ['ดาวศุกร์', 'ดาวพุธ', 'ดาวพฤหัสบดี', 'ดาวอังคาร'],
    answer: 0,
    explain: 'ดาวศุกร์มีอุณหภูมิพื้นผิวเฉลี่ยราว 464 °C สูงกว่าดาวพุธ (เฉลี่ยราว 167 °C) แม้จะอยู่ไกลดวงอาทิตย์กว่า เพราะบรรยากาศ CO₂ หนาแน่นเก็บกักความร้อนไว้' },
  { topic: 'ขนาดและมวลของดาวเคราะห์',
    q: 'ดาวเคราะห์ดวงใดมีทั้งขนาด (เส้นผ่านศูนย์กลาง) และมวลมากที่สุด',
    choices: ['ดาวพฤหัสบดี', 'ดาวเสาร์', 'ดาวเนปจูน', 'ดาวยูเรนัส'],
    answer: 0,
    explain: 'ดาวพฤหัสบดีมีเส้นผ่านศูนย์กลางประมาณ 142,984 กม. (ราว 11 เท่าของโลก) และมีมวลมากกว่าดาวเคราะห์ดวงอื่นทั้งหมดรวมกัน' },
  { topic: 'บรรยากาศของดาวเคราะห์',
    q: 'แก๊สหลักในบรรยากาศของดาวศุกร์คือแก๊สใด',
    choices: ['คาร์บอนไดออกไซด์', 'ไนโตรเจน', 'ออกซิเจน', 'ไฮโดรเจน'],
    answer: 0,
    explain: 'บรรยากาศดาวศุกร์มี CO₂ ราว 96.5% ซึ่งเป็นแก๊สเรือนกระจก และมีเมฆกรดซัลฟิวริกปกคลุม' },
  { topic: 'บรรยากาศของดาวเคราะห์',
    q: 'บรรยากาศของโลกประกอบด้วยแก๊สใดมากที่สุด 2 อันดับแรก',
    choices: ['ไนโตรเจนและออกซิเจน', 'ออกซิเจนและคาร์บอนไดออกไซด์', 'คาร์บอนไดออกไซด์และไนโตรเจน', 'ไฮโดรเจนและฮีเลียม'],
    answer: 0,
    explain: 'บรรยากาศโลกมีไนโตรเจนประมาณ 78% และออกซิเจนประมาณ 21% ส่วนที่เหลือเป็นอาร์กอน คาร์บอนไดออกไซด์ และแก๊สอื่น ๆ' },
  { topic: 'แก๊สยักษ์และน้ำแข็งยักษ์',
    q: 'ข้อใดอธิบายความแตกต่างระหว่างดาวเคราะห์แก๊สยักษ์กับดาวเคราะห์น้ำแข็งยักษ์ได้ถูกต้อง',
    choices: [
      'แก๊สยักษ์ (ดาวพฤหัสบดี ดาวเสาร์) ประกอบด้วยไฮโดรเจนและฮีเลียมเป็นส่วนใหญ่ ส่วนน้ำแข็งยักษ์ (ดาวยูเรนัส ดาวเนปจูน) มีสารประเภทน้ำ แอมโมเนีย และมีเทนในสัดส่วนสูงกว่า',
      'น้ำแข็งยักษ์มีพื้นผิวเป็นน้ำแข็งแข็งที่ยานอวกาศลงจอดได้ ส่วนแก๊สยักษ์ไม่มีพื้นผิว',
      'น้ำแข็งยักษ์มีขนาดใหญ่กว่าแก๊สยักษ์ จึงเก็บน้ำแข็งได้มากกว่า',
      'แก๊สยักษ์ไม่มีวงแหวน ส่วนน้ำแข็งยักษ์ทุกดวงมีวงแหวน'
    ],
    answer: 0,
    explain: 'คำว่า “น้ำแข็ง” ในทางดาราศาสตร์หมายถึงสารระเหยง่ายอย่างน้ำ แอมโมเนีย และมีเทน ซึ่งอยู่ภายในดาวยูเรนัสและดาวเนปจูนในสัดส่วนสูง ทั้ง 4 ดวงไม่มีพื้นผิวแข็งให้ลงจอด และทุกดวงมีวงแหวน' },
  { topic: 'บรรยากาศของดาวเคราะห์',
    q: 'เหตุใดดาวยูเรนัสจึงปรากฏเป็นสีฟ้าอมเขียว',
    choices: ['มีเทนในบรรยากาศดูดกลืนแสงสีแดงและสะท้อนแสงสีฟ้า-เขียวออกมา', 'พื้นผิวปกคลุมด้วยมหาสมุทรน้ำ', 'มีออกซิเจนในบรรยากาศปริมาณมาก', 'สะท้อนสีจากดาวเนปจูนซึ่งอยู่ใกล้กัน'],
    answer: 0,
    explain: 'มีเทนดูดกลืนแสงช่วงความยาวคลื่นสีแดง แสงสีฟ้าและเขียวจึงถูกกระเจิงกลับออกมามากกว่า ทำให้ดาวยูเรนัสและดาวเนปจูนมีโทนสีฟ้า' },
  { topic: 'การหมุนรอบตัวเอง',
    q: 'ดาวเคราะห์ดวงใดหมุนรอบตัวเองเร็วที่สุด (1 วันสั้นที่สุด)',
    choices: ['ดาวพฤหัสบดี (ประมาณ 9.9 ชั่วโมง)', 'โลก (ประมาณ 24 ชั่วโมง)', 'ดาวพุธ (ประมาณ 58.6 วัน)', 'ดาวศุกร์ (ประมาณ 243 วัน)'],
    answer: 0,
    explain: 'ดาวพฤหัสบดีหมุนรอบตัวเองครบรอบในเวลาไม่ถึง 10 ชั่วโมง การหมุนที่เร็วมากทำให้ดาวโป่งออกบริเวณเส้นศูนย์สูตร' },
  { topic: 'การโคจรรอบดวงอาทิตย์',
    q: 'เหตุใดดาวเคราะห์ที่อยู่ไกลดวงอาทิตย์จึงใช้เวลาโคจรครบรอบนานกว่าดาวเคราะห์ที่อยู่ใกล้',
    choices: [
      'เส้นทางโคจรยาวกว่า และเคลื่อนที่ช้ากว่าเพราะแรงโน้มถ่วงจากดวงอาทิตย์อ่อนลงตามระยะทาง',
      'ดาวเคราะห์ที่อยู่ไกลมีมวลมากกว่า จึงเคลื่อนที่ช้า',
      'ดาวเคราะห์ที่อยู่ไกลหมุนรอบตัวเองช้ากว่า',
      'ดาวเคราะห์ที่อยู่ไกลโคจรสวนทางกับดาวเคราะห์ชั้นใน'
    ],
    answer: 0,
    explain: 'ตามกฎข้อที่ 3 ของเคปเลอร์ (T² ∝ a³) ยิ่งอยู่ไกล ระยะทางรอบวงโคจรยิ่งยาว และอัตราเร็วในการโคจรยิ่งต่ำ เพราะแรงโน้มถ่วงจากดวงอาทิตย์ลดลงตามระยะทางยกกำลังสอง คาบการโคจรไม่ขึ้นกับมวลของดาวเคราะห์' }
];
const QUIZ_COUNT = 10;
const QUIZ_POINTS = 3;

/* ---------------------------------------------------------
   4) ด่านที่ 4: FINAL CHALLENGE (6 ข้อ × 5 คะแนน = 30)
   --------------------------------------------------------- */
const FINAL_POOL = [
  { topic: 'วิเคราะห์เหตุผล · อุณหภูมิ',
    q: 'เหตุใดดาวศุกร์จึงมีอุณหภูมิพื้นผิวเฉลี่ยสูงกว่าดาวพุธ ทั้งที่ดาวพุธอยู่ใกล้ดวงอาทิตย์มากกว่า?',
    choices: [
      'ดาวศุกร์มีบรรยากาศหนาแน่นซึ่งเป็นคาร์บอนไดออกไซด์เป็นส่วนใหญ่ ทำให้เกิดปรากฏการณ์เรือนกระจกอย่างรุนแรงและกักเก็บความร้อนไว้',
      'ดาวศุกร์มีขนาดใหญ่กว่าดาวพุธ จึงรับแสงจากดวงอาทิตย์ได้มากกว่า',
      'ดาวศุกร์หมุนรอบตัวเองเร็วมาก ทำให้เกิดความร้อนจากแรงเสียดทาน',
      'ดาวศุกร์มีแกนกลางเป็นลาวาร้อนที่ไหลขึ้นมาปกคลุมพื้นผิวทั้งดวงตลอดเวลา'
    ],
    answer: 0,
    explain: 'ดาวพุธแทบไม่มีบรรยากาศ ความร้อนจึงแผ่ออกสู่อวกาศได้ง่าย (กลางคืนเย็นถึง −173 °C) ส่วนดาวศุกร์มีบรรยากาศ CO₂ หนาแน่น ความดันราว 92 เท่าของโลก รังสีอินฟราเรดที่พื้นผิวแผ่ออกมาถูกดูดกลืนไว้ อุณหภูมิจึงสูงราว 464 °C ทั้งกลางวันและกลางคืน' },
  { topic: 'คำนวณ · แรงโน้มถ่วง',
    context: 'กำหนดให้ความเร่งโน้มถ่วงที่ผิวโลก ≈ 9.8 m/s² และที่ผิวดาวอังคาร ≈ 3.7 m/s²',
    q: 'นักบินอวกาศมีมวล 60 kg เมื่อเดินทางไปยืนบนดาวอังคาร มวลและน้ำหนักของเขาจะเป็นเท่าใด',
    choices: [
      'มวล 60 kg · น้ำหนักประมาณ 222 N',
      'มวลประมาณ 23 kg · น้ำหนักประมาณ 222 N',
      'มวล 60 kg · น้ำหนักประมาณ 588 N',
      'มวลประมาณ 23 kg · น้ำหนักประมาณ 588 N'
    ],
    answer: 0,
    explain: 'มวลคือปริมาณเนื้อสาร ไม่เปลี่ยนตามสถานที่ จึงยังเป็น 60 kg ส่วนน้ำหนัก W = mg = 60 × 3.7 ≈ 222 N (บนโลก W = 60 × 9.8 = 588 N) น้ำหนักบนดาวอังคารจึงเหลือราว 38% ของบนโลก' },
  { topic: 'วิเคราะห์ข้อมูล · การหมุนและการโคจร',
    context: '<table><tr><th>ดาวเคราะห์</th><th>หมุนรอบตัวเอง 1 รอบ</th><th>โคจรรอบดวงอาทิตย์ 1 รอบ</th></tr><tr><td>โลก</td><td>≈ 23.9 ชั่วโมง</td><td>≈ 365.25 วัน</td></tr><tr><td>ดาวศุกร์</td><td>≈ 243 วัน (หมุนกลับทิศ)</td><td>≈ 224.7 วัน</td></tr></table>',
    q: 'จากข้อมูลในตาราง ข้อสรุปใดเกี่ยวกับดาวศุกร์ถูกต้อง',
    choices: [
      'ดาวศุกร์ใช้เวลาหมุนรอบตัวเอง 1 รอบนานกว่าการโคจรรอบดวงอาทิตย์ 1 รอบ',
      'หนึ่งปีของดาวศุกร์ (โคจรรอบดวงอาทิตย์) ยาวนาน 243 วันของโลก',
      'ดาวศุกร์โคจรรอบดวงอาทิตย์ช้ากว่าโลก เพราะใช้เวลาหมุนรอบตัวเองนานกว่า',
      'ดาวศุกร์ไม่หมุนรอบตัวเอง แต่โคจรรอบดวงอาทิตย์เท่านั้น'
    ],
    answer: 0,
    explain: 'ต้องแยก “การหมุนรอบตัวเอง (rotation)” กับ “การโคจรรอบดวงอาทิตย์ (revolution)” ให้ออก ดาวศุกร์หมุนรอบตัวเอง 243 วัน แต่โคจรรอบดวงอาทิตย์เพียง 224.7 วัน จึงเป็นดาวเคราะห์ที่ “1 รอบการหมุน” ยาวกว่า “1 ปี” ของตัวเอง ส่วนดาวศุกร์โคจรเร็วกว่าโลกเพราะอยู่ใกล้ดวงอาทิตย์กว่า' },
  { topic: 'วิเคราะห์เหตุผล · น้ำบนดาวอังคาร',
    q: 'ปัจจุบันน้ำในสถานะของเหลวไม่สามารถคงอยู่บนพื้นผิวดาวอังคารได้อย่างถาวร เหตุผลหลักคือข้อใด',
    choices: [
      'ความดันบรรยากาศต่ำมาก (ราว 0.6% ของโลก) และอุณหภูมิเฉลี่ยต่ำ น้ำจึงแข็งตัวหรือระเหิด/ระเหยออกไปอย่างรวดเร็ว',
      'ดาวอังคารอยู่ใกล้ดวงอาทิตย์มากเกินไป ทำให้น้ำเดือดหมด',
      'ดาวอังคารไม่เคยมีน้ำอยู่เลยตั้งแต่กำเนิด',
      'แรงโน้มถ่วงของดาวอังคารมากกว่าโลก จึงดึงน้ำทั้งหมดลงไปใต้ดิน'
    ],
    answer: 0,
    explain: 'ที่ความดันต่ำมาก ช่วงอุณหภูมิที่น้ำเป็นของเหลวได้จะแคบลงมาก ประกอบกับอุณหภูมิเฉลี่ยราว −65 °C น้ำจึงอยู่ในรูปน้ำแข็ง (เช่นที่ขั้วดาว) หรือกลายเป็นไอ ทั้งที่มีหลักฐานทางธรณีวิทยาว่าในอดีตดาวอังคารเคยมีน้ำไหลบนพื้นผิว และดาวอังคารมีแรงโน้มถ่วงน้อยกว่าโลก' },
  { topic: 'คำนวณ · กฎของเคปเลอร์',
    context: 'กฎข้อที่ 3 ของเคปเลอร์: สำหรับวัตถุที่โคจรรอบดวงอาทิตย์ T² = a³ เมื่อ T มีหน่วยเป็น “ปีของโลก” และ a (ระยะห่างเฉลี่ย) มีหน่วยเป็น AU',
    q: 'ถ้าวัตถุหนึ่งโคจรรอบดวงอาทิตย์ที่ระยะห่างเฉลี่ย 4 AU จะมีคาบการโคจรประมาณเท่าใด',
    choices: ['8 ปี', '4 ปี', '16 ปี', '64 ปี'],
    answer: 0,
    explain: 'T² = a³ = 4³ = 64 ดังนั้น T = √64 = 8 ปี ลองตรวจสอบกับดาวพฤหัสบดี (a ≈ 5.2 AU): T = √(5.2³) ≈ 11.9 ปี ตรงกับค่าจริง 11.86 ปี' },
  { topic: 'วิเคราะห์เหตุผล · ฤดูกาล',
    q: 'บางบริเวณของดาวยูเรนัสได้รับแสงอาทิตย์ต่อเนื่องหลายสิบปี แล้วมืดอีกหลายสิบปี สาเหตุหลักคือข้อใด',
    choices: [
      'แกนหมุนเอียงเกือบ 98° ร่วมกับคาบการโคจรที่ยาวนานถึง 84 ปี',
      'วงโคจรเป็นวงรีมาก จึงบางช่วงเข้าใกล้ดวงอาทิตย์มากเกินไป',
      'ดาวยูเรนัสหมุนรอบตัวเอง 1 รอบใช้เวลา 84 ปี',
      'มีเทนในบรรยากาศสะท้อนแสงอาทิตย์ออกไปหมดในบางช่วง'
    ],
    answer: 0,
    explain: 'แกนของดาวยูเรนัสเกือบนอนราบกับระนาบวงโคจร ขั้วหนึ่งจึงหันเข้าหาดวงอาทิตย์ราว 1/4 ของวงโคจร (~21 ปี) และในรอบ 84 ปี แต่ละขั้วสว่างต่อเนื่องราว 42 ปี และมืดราว 42 ปี ส่วนการหมุนรอบตัวเองของดาวยูเรนัสใช้เวลาเพียงประมาณ 17 ชั่วโมง' }
];
const FINAL_POINTS = 5;

/* ---------------------------------------------------------
   5) ด่าน และ ระดับการประเมิน
   --------------------------------------------------------- */
const STAGES = [
  { key: 'order', en: 'PLANET ORDER', th: 'เรียงลำดับดาวเคราะห์', max: 20 },
  { key: 'match', en: 'PLANET MATCHING', th: 'จับคู่ข้อมูลดาวเคราะห์', max: 20 },
  { key: 'quiz', en: 'ASTRONOMY QUIZ', th: 'ตอบคำถามดาราศาสตร์', max: 30 },
  { key: 'final', en: 'FINAL CHALLENGE', th: 'พิชิตความรู้ระบบสุริยะ', max: 30 }
];
const RANKS = [
  { min: 80, en: 'PLANET MASTER', th: 'จ้าวแห่งดาวเคราะห์', cls: 'rank-master', msg: 'ยอดเยี่ยม! คุณมีความรู้เรื่องระบบสุริยะอย่างลึกซึ้ง สมกับตำแหน่งจ้าวแห่งดาวเคราะห์' },
  { min: 60, en: 'SPACE EXPLORER', th: 'นักสำรวจอวกาศ', cls: 'rank-explorer', msg: 'เก่งมาก! พื้นฐานแน่น ทบทวนจุดที่พลาดอีกนิดก็จะเป็นจ้าวแห่งดาวเคราะห์ได้' },
  { min: 40, en: 'PLANET LEARNER', th: 'ผู้เรียนรู้จักดาวเคราะห์', cls: 'rank-learner', msg: 'เริ่มต้นได้ดี ลองอ่านสารานุกรมดาวเคราะห์แล้วกลับมาท้าทายอีกครั้ง' },
  { min: 0, en: 'SPACE ROOKIE', th: 'นักเริ่มต้นสำรวจอวกาศ', cls: 'rank-rookie', msg: 'ทุกการเดินทางเริ่มจากก้าวแรก ศึกษาสารานุกรมดาวเคราะห์แล้วลองใหม่อีกครั้งนะ' }
];
const STORAGE_KEY = 'planetMaster.highScore.v1';
const SOUND_KEY = 'planetMaster.sound';
const PLAYER_KEY = 'planetMaster.lastPlayer.v1';
const LOCAL_BOARD_KEY = 'planetMaster.localBoard.v1';
const BOARD_COLLECTION = 'scores';

/* ---------------------------------------------------------
   6) สถานะเกม
   --------------------------------------------------------- */
const state = {
  active: false,
  scores: [null, null, null, null],   // คะแนนแต่ละด่าน (null = ยังไม่ทำ)
  startTime: 0,
  endTime: 0,
  timerId: null,
  current: -1,                         // ด่านที่กำลังเล่น
  player: null,                        // { first, last, room }
  // ด่าน 1
  order: [], orderSubmitted: false, orderSelected: null,
  // ด่าน 2
  match: {}, matchSubmitted: false, matchSelected: null, matchItems: [],
  // ด่าน 3–4
  quiz: null
};

/* ---------------------------------------------------------
   7) Utilities
   --------------------------------------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function fmtScore(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}
function fmtTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
function fmtTimeThai(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60), s = total % 60;
  return m > 0 ? `${m} นาที ${s} วินาที` : `${s} วินาที`;
}
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function planetHTML(id, size) {
  const style = size ? ` style="font-size:${size}px"` : '';
  let inner = '';
  if (id === 'saturn') inner = '<span class="ring back"></span><span class="body"></span><span class="ring"></span>';
  if (id === 'uranus') inner = '<span class="ring"></span>';
  return `<span class="planet p-${id}"${style} aria-hidden="true">${inner}</span>`;
}
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}
const totalScore = () => state.scores.reduce((s, v) => s + (v || 0), 0);

/* ---------------------------------------------------------
   8) เสียงประกอบ (Web Audio — ไม่ต้องใช้ไฟล์เสียง)
   --------------------------------------------------------- */
const Sound = {
  ctx: null,
  enabled: localStorage.getItem(SOUND_KEY) !== 'off',
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { this.ctx = new AC(); } catch (e) { return null; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur = 0.12, type = 'sine', delay = 0, vol = 0.08) {
    if (!this.enabled) return;
    const ctx = this.ensure(); if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  },
  click() { this.tone(660, 0.06, 'triangle', 0, 0.04); },
  correct() { this.tone(660, 0.12, 'sine'); this.tone(990, 0.18, 'sine', 0.1); },
  wrong() { this.tone(220, 0.22, 'sawtooth', 0, 0.05); this.tone(165, 0.25, 'sawtooth', 0.12, 0.05); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'triangle', i * 0.12, 0.07)); }
};
function updateSoundButton() {
  $('#sound-toggle').classList.toggle('muted', !Sound.enabled);
}

/* ---------------------------------------------------------
   9) ระบบเปลี่ยนหน้า
   --------------------------------------------------------- */
const GAME_SCREENS = ['screen-map', 'screen-stage1', 'screen-stage2', 'screen-quiz', 'screen-clear', 'screen-victory'];
function showScreen(id) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  el.classList.add('active');
  const inGame = state.active && GAME_SCREENS.includes(id);
  document.body.classList.toggle('in-game', inGame);
  $('#hud').classList.toggle('hidden', !inGame);
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  // ย้ายโฟกัสไปที่หัวข้อเพื่อการเข้าถึง
  const h = el.querySelector('h1, h2');
  if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
}

/* ---------------------------------------------------------
   10) HUD / ตัวจับเวลา / ความคืบหน้า
   --------------------------------------------------------- */
function updateHUD() {
  $('#hud-score').textContent = fmtScore(totalScore());
  const done = state.scores.filter(v => v !== null).length;
  $('#hud-progress-bar').style.width = (done / 4 * 100) + '%';
  $$('.hud-steps .step').forEach((el, i) => {
    el.classList.toggle('done', state.scores[i] !== null);
    el.classList.toggle('current', i === state.current && state.scores[i] === null);
  });
  const st = STAGES[state.current];
  $('#hud-stage-name').textContent = st ? `${state.current + 1} · ${st.en}` : 'MISSION MAP';
}
function startTimer() {
  stopTimer();
  state.startTime = Date.now();
  state.endTime = 0;
  const tick = () => { $('#hud-time').textContent = fmtTime(Date.now() - state.startTime); };
  tick();
  state.timerId = setInterval(tick, 1000);
}
function stopTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

/* ---------------------------------------------------------
   11) เริ่มเกม / รีเซ็ต / ออกจากเกม
   --------------------------------------------------------- */
function resetGameState() {
  stopTimer();
  state.active = false;
  state.scores = [null, null, null, null];
  state.current = -1;
  state.startTime = 0; state.endTime = 0;
  state.order = []; state.orderSubmitted = false; state.orderSelected = null;
  state.match = {}; state.matchSubmitted = false; state.matchSelected = null; state.matchItems = [];
  state.quiz = null;
  $('#hud-time').textContent = '00:00';
}
function startGame() {
  if (!state.player) { showRegister(); return; }
  resetGameState();
  state.active = true;
  $('#map-pilot').textContent = `${state.player.first} ${state.player.last} (${state.player.room})`;
  startTimer();
  updateHUD();
  renderMap();
  showScreen('screen-map');
}
function canEnterStage(i) {
  if (!state.active) return false;
  if (state.scores[i] !== null) return false;              // ทำแล้ว เล่นซ้ำเพื่อเก็บคะแนนไม่ได้
  return state.scores.slice(0, i).every(v => v !== null);  // ต้องผ่านด่านก่อนหน้าครบ
}
function enterStage(i) {
  if (!canEnterStage(i)) {
    toast(state.scores[i] !== null ? 'ภารกิจนี้ทำเสร็จแล้ว' : 'ต้องผ่านภารกิจก่อนหน้าก่อนจึงจะปลดล็อก');
    Sound.wrong();
    return;
  }
  Sound.click();
  state.current = i;
  updateHUD();
  if (i === 0) initStage1();
  else if (i === 1) initStage2();
  else initQuiz(i);
}
function requestQuit() {
  if (!state.active) { goHome(); return; }
  openModal('#confirm-modal');
}
function goHome() {
  resetGameState();
  renderBestScore();
  showScreen('screen-home');
}

/* ---------------------------------------------------------
   12) Mission Map
   --------------------------------------------------------- */
function renderMap() {
  const list = $('#map-list');
  list.innerHTML = '';
  STAGES.forEach((st, i) => {
    const done = state.scores[i] !== null;
    const ready = canEnterStage(i);
    const btn = document.createElement('button');
    btn.className = 'map-node ' + (done ? 'done' : ready ? 'ready' : 'locked');
    btn.setAttribute('aria-disabled', String(!ready));
    const status = done ? `✓ สำเร็จ · ${fmtScore(state.scores[i])}/${st.max}` : ready ? '▶ พร้อมเริ่มภารกิจ' : '🔒 ล็อกอยู่';
    btn.innerHTML = `
      <span class="mn-no">0${i + 1}</span>
      <span class="mn-title">${st.en}</span>
      <span class="mn-th">${st.th} · ${st.max} คะแนน</span>
      <span class="mn-status">${status}</span>`;
    btn.addEventListener('click', () => enterStage(i));
    list.appendChild(btn);
  });
}

/* ---------------------------------------------------------
   13) ระบบลากวาง (Pointer Events: เมาส์ + หน้าจอสัมผัส + ปากกา)
   --------------------------------------------------------- */
function makeDraggable(el, opts) {
  const { targetSelector, canDrag, onTap, onDrop } = opts;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (canDrag && !canDrag()) return;
    const startX = e.clientX, startY = e.clientY;
    const rect = el.getBoundingClientRect();
    const offX = startX - rect.left, offY = startY - rect.top;
    let dragging = false, ghost = null, over = null;
    try { el.setPointerCapture(e.pointerId); } catch (_) {}

    const findTarget = (x, y) => {
      const hit = document.elementFromPoint(x, y);
      const t = hit ? hit.closest(targetSelector) : null;
      return t && t !== el ? t : null;
    };
    const onMove = ev => {
      if (!dragging) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 8) return;
        dragging = true;
        ghost = el.cloneNode(true);
        ghost.classList.add('drag-ghost');
        ghost.classList.remove('selected', 'dragging');
        ghost.style.width = rect.width + 'px';
        ghost.style.height = rect.height + 'px';
        document.body.appendChild(ghost);
        el.classList.add('dragging');
      }
      ev.preventDefault();
      ghost.style.transform = `translate(${ev.clientX - offX}px, ${ev.clientY - offY}px) rotate(-3deg) scale(1.05)`;
      const t = findTarget(ev.clientX, ev.clientY);
      if (t !== over) {
        if (over) over.classList.remove('drop-target');
        over = t;
        if (over) over.classList.add('drop-target');
      }
      // เลื่อนหน้าจออัตโนมัติเมื่อลากใกล้ขอบจอ
      const edge = 60;
      if (ev.clientY < edge) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - edge) window.scrollBy(0, 12);
    };
    const cleanup = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onCancel);
      if (ghost) ghost.remove();
      if (over) over.classList.remove('drop-target');
      el.classList.remove('dragging');
    };
    const onUp = ev => {
      const wasDragging = dragging;
      const t = wasDragging ? findTarget(ev.clientX, ev.clientY) : null;
      cleanup();
      if (wasDragging) { if (t) onDrop(t); }
      else if (onTap) onTap();
    };
    const onCancel = () => cleanup();
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
  });
  // รองรับคีย์บอร์ด
  el.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && onTap) { e.preventDefault(); if (!canDrag || canDrag()) onTap(); }
  });
}

/* ---------------------------------------------------------
   14) ด่านที่ 1: PLANET ORDER
   --------------------------------------------------------- */
function initStage1() {
  // สุ่มจนกว่าจะไม่ตรงกับคำตอบที่ถูก
  let order;
  do { order = shuffle(CORRECT_ORDER); } while (order.every((id, i) => id === CORRECT_ORDER[i]));
  state.order = order;
  state.orderSubmitted = false;
  state.orderSelected = null;
  $('#s1-feedback').classList.add('hidden');
  $('#s1-submit').classList.remove('hidden');
  $('#s1-submit').disabled = false;
  $('#s1-next').classList.add('hidden');
  renderStage1();
  showScreen('screen-stage1');
}
function renderStage1(results) {
  const list = $('#order-list');
  list.innerHTML = '';
  state.order.forEach((id, i) => {
    const p = PLANET_BY_ID[id];
    const slot = document.createElement('div');
    slot.className = 'order-slot';
    slot.setAttribute('role', 'listitem');
    const card = document.createElement('div');
    card.className = 'order-card';
    card.dataset.index = i;
    card.tabIndex = state.orderSubmitted ? -1 : 0;
    card.setAttribute('aria-label', `ตำแหน่งที่ ${i + 1}: ${p.th}`);
    let mark = '';
    if (results) {
      const ok = results[i];
      card.classList.add(ok ? 'correct' : 'wrong');
      const correctPos = CORRECT_ORDER.indexOf(id) + 1;
      mark = `<span class="oc-mark">${ok ? '✓ ถูกต้อง' : `✗ ควรเป็นลำดับ ${correctPos}`}</span>`;
    }
    if (state.orderSelected === i) card.classList.add('selected');
    card.innerHTML = `${planetHTML(id)}<span class="oc-name">${p.th}</span>${mark}`;
    slot.innerHTML = `<span class="slot-no">${String(i + 1).padStart(2, '0')}</span>`;
    slot.appendChild(card);
    list.appendChild(slot);

    if (!state.orderSubmitted) {
      makeDraggable(card, {
        targetSelector: '.order-card',
        canDrag: () => !state.orderSubmitted,
        onTap: () => {
          if (state.orderSelected === null) { state.orderSelected = i; Sound.click(); renderStage1(); }
          else if (state.orderSelected === i) { state.orderSelected = null; renderStage1(); }
          else { swapOrder(state.orderSelected, i); }
        },
        onDrop: target => swapOrder(i, Number(target.dataset.index))
      });
    }
  });
}
function swapOrder(a, b) {
  if (state.orderSubmitted || a === b || isNaN(b)) return;
  const o = state.order;
  [o[a], o[b]] = [o[b], o[a]];
  state.orderSelected = null;
  Sound.click();
  renderStage1();
  [a, b].forEach(i => {
    const c = $(`#order-list .order-card[data-index="${i}"]`);
    if (c) c.classList.add('swap-anim');
  });
}
function submitStage1() {
  if (state.orderSubmitted || state.scores[0] !== null) return;  // ป้องกันการส่งซ้ำ
  state.orderSubmitted = true;
  state.orderSelected = null;
  $('#s1-submit').disabled = true;

  const results = state.order.map((id, i) => id === CORRECT_ORDER[i]);
  const correct = results.filter(Boolean).length;
  const score = correct * 2.5;
  state.scores[0] = score;
  renderStage1(results);
  updateHUD();

  const fb = $('#s1-feedback');
  const perfect = correct === 8;
  fb.className = 'feedback ' + (perfect ? 'good' : correct >= 4 ? 'mid' : 'bad');
  const answerRow = CORRECT_ORDER.map((id, i) =>
    `<div class="answer-item">${planetHTML(id)}<span>${i + 1}. ${PLANET_BY_ID[id].th}</span></div>`).join('');
  fb.innerHTML = `
    <h4>${perfect ? '🎉 ยอดเยี่ยม! เรียงถูกต้องทั้งหมด' : `เรียงถูกตำแหน่ง ${correct} จาก 8 ดวง`} <span class="pts-badge">+${fmtScore(score)} / 20 คะแนน</span></h4>
    ${perfect ? '<p>คุณรู้ลำดับดาวเคราะห์ทั้ง 8 ดวงในระบบสุริยะอย่างแม่นยำ</p>' : '<p><b>ลำดับที่ถูกต้อง</b> (จากใกล้ไปไกลดวงอาทิตย์):</p>'}
    ${perfect ? '' : `<div class="answer-row">${answerRow}</div>`}
    <div class="explain-box"><strong>จำง่าย ๆ:</strong> ดาวเคราะห์ชั้นใน (หิน) 4 ดวงแรก คือ พุธ–ศุกร์–โลก–อังคาร จากนั้นเป็นแถบดาวเคราะห์น้อย ตามด้วยแก๊สยักษ์ พฤหัสบดี–เสาร์ และน้ำแข็งยักษ์ ยูเรนัส–เนปจูน</div>`;
  fb.classList.remove('hidden');
  perfect ? Sound.correct() : Sound.wrong();

  $('#s1-submit').classList.add('hidden');
  $('#s1-next').classList.remove('hidden');
  fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------------------------------------------------------
   15) ด่านที่ 2: PLANET MATCHING
   --------------------------------------------------------- */
function initStage2() {
  state.matchItems = shuffle(MATCH_ITEMS);
  state.match = Object.fromEntries(MATCH_ITEMS.map(m => [m.id, null]));
  state.matchSubmitted = false;
  state.matchSelected = null;
  $('#s2-feedback').classList.add('hidden');
  $('#s2-submit').classList.remove('hidden');
  $('#s2-submit').disabled = false;
  $('#s2-reset').classList.remove('hidden');
  $('#s2-next').classList.add('hidden');
  state.poolOrder = shuffle(CORRECT_ORDER);
  renderStage2();
  showScreen('screen-stage2');
}
function chipEl(planetId, from) {
  const p = PLANET_BY_ID[planetId];
  const chip = document.createElement('div');
  chip.className = 'chip';
  chip.dataset.planet = planetId;
  chip.dataset.from = from;   // 'pool' หรือ id ของช่อง
  chip.tabIndex = state.matchSubmitted ? -1 : 0;
  chip.setAttribute('role', 'button');
  chip.setAttribute('aria-label', p.th);
  chip.innerHTML = `${planetHTML(planetId)}<span>${p.th}</span>`;
  if (state.matchSelected && state.matchSelected.planet === planetId) chip.classList.add('selected');
  return chip;
}
function placeChip(planetId, slotId) {
  if (state.matchSubmitted) return;
  // เอาออกจากช่องเดิม (ถ้ามี)
  for (const k in state.match) if (state.match[k] === planetId) state.match[k] = null;
  // ถ้าช่องปลายทางมีดาวอยู่แล้ว ดาวนั้นจะกลับไปที่กล่อง
  if (slotId) state.match[slotId] = planetId;
  state.matchSelected = null;
  Sound.click();
  renderStage2();
}
function renderStage2(showResult) {
  const pool = $('#match-pool');
  const list = $('#match-list');
  pool.innerHTML = '';
  list.innerHTML = '';
  const used = new Set(Object.values(state.match).filter(Boolean));
  const remaining = state.poolOrder.filter(id => !used.has(id));

  if (!state.matchSubmitted) {
    remaining.forEach(id => {
      const chip = chipEl(id, 'pool');
      pool.appendChild(chip);
      bindChip(chip);
    });
    if (!remaining.length) pool.innerHTML = '<span class="pool-empty">วางครบทุกช่องแล้ว — ตรวจทานแล้วกดส่งคำตอบ</span>';
    pool.classList.remove('hidden');
  } else {
    pool.classList.add('hidden');
  }

  state.matchItems.forEach(item => {
    const row = document.createElement('div');
    row.className = 'match-row';
    const p = document.createElement('p');
    p.textContent = item.text;
    const slot = document.createElement('div');
    slot.className = 'match-slot';
    slot.dataset.slot = item.id;
    slot.tabIndex = state.matchSubmitted ? -1 : 0;
    slot.setAttribute('role', 'button');
    const placed = state.match[item.id];
    if (placed) {
      slot.classList.add('filled');
      const chip = chipEl(placed, item.id);
      slot.appendChild(chip);
      if (!state.matchSubmitted) bindChip(chip);
      slot.setAttribute('aria-label', `${item.text}: ${PLANET_BY_ID[placed].th}`);
    } else {
      slot.textContent = 'วางดาวเคราะห์ที่นี่';
      slot.setAttribute('aria-label', `${item.text}: ช่องว่าง`);
    }
    if (!state.matchSubmitted) {
      slot.addEventListener('click', e => {
        if (e.target.closest('.chip')) return; // การแตะชิปจัดการใน bindChip
        if (state.matchSelected) placeChip(state.matchSelected.planet, item.id);
        else if (placed) placeChip(placed, null);
        else toast('เลือกดาวเคราะห์ก่อน แล้วแตะช่องนี้');
      });
      slot.addEventListener('keydown', e => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === slot) { e.preventDefault(); slot.click(); }
      });
    }
    row.append(p, slot);
    if (showResult) {
      const ok = placed === item.planet;
      row.classList.add(ok ? 'correct' : 'wrong');
      const ex = document.createElement('div');
      ex.className = 'mr-explain';
      ex.innerHTML = ok
        ? `<b>✓ ถูกต้อง</b> — ${escapeHTML(item.explain)}`
        : `<b>✗ คำตอบที่ถูกคือ ${PLANET_BY_ID[item.planet].th}</b> — ${escapeHTML(item.explain)}`;
      row.appendChild(ex);
    }
    list.appendChild(row);
  });
}
function bindChip(chip) {
  const planetId = chip.dataset.planet;
  const from = chip.dataset.from;
  makeDraggable(chip, {
    targetSelector: '.match-slot, .match-pool',
    canDrag: () => !state.matchSubmitted,
    onTap: () => {
      if (from !== 'pool') {
        // แตะชิปที่อยู่ในช่อง: ถ้ามีดาวที่เลือกไว้ => วางแทนที่, ถ้าไม่มี => นำออกกลับไปที่กล่อง
        if (state.matchSelected && state.matchSelected.planet !== planetId) placeChip(state.matchSelected.planet, from);
        else placeChip(planetId, null);
        return;
      }
      if (state.matchSelected && state.matchSelected.planet === planetId) state.matchSelected = null;
      else state.matchSelected = { planet: planetId };
      Sound.click();
      renderStage2();
    },
    onDrop: target => {
      if (target.classList.contains('match-pool')) placeChip(planetId, null);
      else placeChip(planetId, target.dataset.slot);
    }
  });
}
function submitStage2() {
  if (state.matchSubmitted || state.scores[1] !== null) return;
  const empty = Object.values(state.match).filter(v => !v).length;
  if (empty > 0) { toast(`ยังเหลือช่องว่างอีก ${empty} ช่อง`); Sound.wrong(); return; }
  state.matchSubmitted = true;
  state.matchSelected = null;
  $('#s2-submit').disabled = true;
  const correct = MATCH_ITEMS.filter(m => state.match[m.id] === m.planet).length;
  const score = correct * 2.5;
  state.scores[1] = score;
  updateHUD();
  renderStage2(true);

  const fb = $('#s2-feedback');
  const perfect = correct === 8;
  fb.className = 'feedback ' + (perfect ? 'good' : correct >= 4 ? 'mid' : 'bad');
  fb.innerHTML = `
    <h4>${perfect ? '🎉 จับคู่ถูกต้องทั้งหมด!' : `จับคู่ถูก ${correct} จาก 8 ข้อ`} <span class="pts-badge">+${fmtScore(score)} / 20 คะแนน</span></h4>
    <p>${perfect ? 'คุณรู้จักลักษณะเด่นของดาวเคราะห์ทุกดวงเป็นอย่างดี' : 'ดูคำอธิบายใต้แต่ละข้อเพื่อทบทวนความรู้ (ข้อที่ผิดจะแสดงคำตอบที่ถูกต้อง)'}</p>`;
  fb.classList.remove('hidden');
  perfect ? Sound.correct() : Sound.wrong();
  $('#s2-submit').classList.add('hidden');
  $('#s2-reset').classList.add('hidden');
  $('#s2-next').classList.remove('hidden');
  fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ---------------------------------------------------------
   16) ด่านที่ 3 และ 4: QUIZ
   --------------------------------------------------------- */
function initQuiz(stageIndex) {
  const isFinal = stageIndex === 3;
  const source = isFinal ? shuffle(FINAL_POOL) : shuffle(QUIZ_POOL).slice(0, QUIZ_COUNT);
  state.quiz = {
    stage: stageIndex,
    isFinal,
    points: isFinal ? FINAL_POINTS : QUIZ_POINTS,
    max: STAGES[stageIndex].max,
    questions: source.map(q => ({
      ...q,
      options: shuffle(q.choices.map((text, i) => ({ text, correct: i === q.answer })))
    })),
    index: 0,
    selected: null,
    answered: false,
    score: 0
  };
  const screen = $('#screen-quiz');
  screen.classList.toggle('final-mode', isFinal);
  $('#quiz-badge').textContent = isFinal ? 'MISSION 04 · FINAL · 30 คะแนน' : 'MISSION 03 · 30 คะแนน';
  $('#quiz-title').innerHTML = isFinal
    ? 'FINAL CHALLENGE <span>ภารกิจสุดท้าย พิชิตความรู้ระบบสุริยะ</span>'
    : 'ASTRONOMY QUIZ <span>ตอบคำถามดาราศาสตร์</span>';
  renderQuestion();
  showScreen('screen-quiz');
}
function renderQuestion() {
  const qz = state.quiz;
  const q = qz.questions[qz.index];
  const total = qz.questions.length;
  qz.selected = null;
  qz.answered = false;

  $('#quiz-count').textContent = `ข้อ ${qz.index + 1}/${total}`;
  $('#quiz-topic').textContent = q.topic;
  $('#quiz-stage-score').textContent = `${fmtScore(qz.score)}/${qz.max}`;
  $('#quiz-progress-bar').style.width = (qz.index / total * 100) + '%';

  const ctx = $('#quiz-context');
  if (q.context) { ctx.innerHTML = q.context; ctx.classList.remove('hidden'); }
  else { ctx.innerHTML = ''; ctx.classList.add('hidden'); }
  $('#quiz-question').textContent = q.q;

  const wrap = $('#quiz-choices');
  wrap.innerHTML = '';
  const keys = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.className = 'choice';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.dataset.i = i;
    b.innerHTML = `<span class="c-key">${keys[i]}</span><span class="c-text">${escapeHTML(opt.text)}</span>`;
    b.addEventListener('click', () => selectChoice(i));
    wrap.appendChild(b);
  });

  $('#quiz-feedback').classList.add('hidden');
  const confirm = $('#quiz-confirm');
  confirm.classList.remove('hidden');
  confirm.disabled = true;
  $('#quiz-next').classList.add('hidden');
}
function selectChoice(i) {
  const qz = state.quiz;
  if (!qz || qz.answered) return;
  qz.selected = i;
  Sound.click();
  $$('#quiz-choices .choice').forEach((b, j) => {
    b.classList.toggle('selected', j === i);
    b.setAttribute('aria-checked', String(j === i));
  });
  $('#quiz-confirm').disabled = false;
}
function confirmAnswer() {
  const qz = state.quiz;
  if (!qz || qz.answered || qz.selected === null) return;  // ป้องกันการกดซ้ำ
  qz.answered = true;
  $('#quiz-confirm').disabled = true;

  const q = qz.questions[qz.index];
  const ok = q.options[qz.selected].correct;
  if (ok) qz.score += qz.points;

  $$('#quiz-choices .choice').forEach((b, j) => {
    b.disabled = true;
    b.classList.remove('selected');
    if (q.options[j].correct) b.classList.add('correct');
    else if (j === qz.selected) b.classList.add('wrong');
  });
  const correctText = q.options.find(o => o.correct).text;
  const fb = $('#quiz-feedback');
  fb.className = 'feedback ' + (ok ? 'good' : 'bad');
  fb.innerHTML = `
    <h4>${ok ? '✓ ถูกต้อง!' : '✗ ยังไม่ถูก'} <span class="pts-badge">${ok ? '+' + qz.points : '+0'} คะแนน</span></h4>
    ${ok ? '' : `<p><b>คำตอบที่ถูกต้อง:</b> ${escapeHTML(correctText)}</p>`}
    <div class="explain-box"><strong>คำอธิบาย:</strong> ${escapeHTML(q.explain)}</div>`;
  fb.classList.remove('hidden');
  ok ? Sound.correct() : Sound.wrong();

  $('#quiz-stage-score').textContent = `${fmtScore(qz.score)}/${qz.max}`;
  $('#quiz-progress-bar').style.width = ((qz.index + 1) / qz.questions.length * 100) + '%';
  $('#hud-score').textContent = fmtScore(totalScore() + qz.score);

  const last = qz.index === qz.questions.length - 1;
  const next = $('#quiz-next');
  next.querySelector('.btn-en').textContent = last ? 'FINISH MISSION' : 'NEXT QUESTION';
  next.querySelector('.btn-th').textContent = last ? 'จบภารกิจ' : 'ข้อถัดไป';
  $('#quiz-confirm').classList.add('hidden');
  next.classList.remove('hidden');
  fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function nextQuestion() {
  const qz = state.quiz;
  if (!qz || !qz.answered) return;
  if (qz.index < qz.questions.length - 1) {
    qz.index++;
    renderQuestion();
    $('#quiz-question').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else {
    finishQuizStage();
  }
}
function finishQuizStage() {
  const qz = state.quiz;
  if (state.scores[qz.stage] !== null) return;   // ป้องกันการบันทึกคะแนนซ้ำ
  state.scores[qz.stage] = qz.score;
  updateHUD();
  if (qz.isFinal) showVictory();
  else showStageClear(qz.stage);
}

/* ---------------------------------------------------------
   17) หน้าผ่านด่าน / ชัยชนะ / ผลลัพธ์
   --------------------------------------------------------- */
function showStageClear(i) {
  const st = STAGES[i];
  const sc = state.scores[i];
  $('#clear-score').textContent = fmtScore(sc);
  $('#clear-max').textContent = '/' + st.max;
  const pct = sc / st.max;
  $('#clear-msg').textContent = `${st.en} · ${st.th} — ` +
    (pct === 1 ? 'สมบูรณ์แบบ! ได้คะแนนเต็ม' : pct >= .7 ? 'ทำได้ดีมาก!' : pct >= .4 ? 'ผ่านภารกิจแล้ว ลุยต่อเลย' : 'ผ่านภารกิจแล้ว ด่านต่อไปสู้ใหม่!');
  $('#clear-total').textContent = fmtScore(totalScore());
  const next = STAGES[i + 1];
  $('#clear-next').querySelector('.btn-th').textContent = next ? `ไปภารกิจที่ ${i + 2}: ${next.en}` : 'ดูผล';
  Sound.win();
  showScreen('screen-clear');
}
function showVictory() {
  state.endTime = Date.now();
  stopTimer();
  $('#hud-time').textContent = fmtTime(state.endTime - state.startTime);
  Sound.win();
  showScreen('screen-victory');
  launchConfetti();
}
function launchConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#4fe3ff', '#a56bff', '#ff5fd2', '#ffcc4d', '#3ef0a3', '#ffffff'];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('span');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = (2.4 + Math.random() * 2.4) + 's';
    c.style.animationDelay = (Math.random() * 0.8) + 's';
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}
function getRank(score) { return RANKS.find(r => score >= r.min); }

function loadBest() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; } catch (_) { return null; }
}
function saveBest(rec) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rec)); } catch (_) {}
}
function renderBestScore() {
  const best = loadBest();
  $('#best-score-text').innerHTML = best
    ? `<b>${fmtScore(best.score)}</b>/100 · ${escapeHTML(getRank(best.score).en)} · ${fmtTime(best.time)}`
    : 'ยังไม่มีสถิติ — เริ่มภารกิจแรกของคุณ!';
}

function showResult() {
  if (!state.active || state.scores.some(v => v === null)) { goHome(); return; }
  const total = totalScore();
  const time = (state.endTime || Date.now()) - state.startTime;
  const pct = Math.round(total);       // คะแนนเต็ม 100 จึงเท่ากับเปอร์เซ็นต์
  const rank = getRank(total);

  // บันทึกคะแนนสูงสุด (คะแนนมากกว่า หรือเท่ากันแต่ใช้เวลาน้อยกว่า)
  const best = loadBest();
  const isRecord = !best || total > best.score || (total === best.score && time < best.time);
  if (isRecord) saveBest({ score: total, time, date: new Date().toISOString() });
  const bestNow = loadBest() || { score: total, time };

  $('#result-total').textContent = fmtScore(total);
  $('#result-percent').textContent = (total % 1 === 0 ? pct : total.toFixed(1)) + '%';
  $('#score-ring').style.setProperty('--p', 0);
  const rb = $('#screen-result .rank-box');
  rb.className = 'rank-box ' + rank.cls;
  $('#result-rank-en').textContent = rank.en;
  $('#result-rank-th').textContent = rank.th;
  $('#result-msg').textContent = rank.msg;
  $('#new-record').classList.toggle('hidden', !isRecord);
  $('#result-time').textContent = `${fmtTime(time)} (${fmtTimeThai(time)})`;
  $('#result-best').textContent = `${fmtScore(bestNow.score)}/100 · ${fmtTime(bestNow.time)}`;

  $('#result-breakdown').innerHTML = STAGES.map((st, i) => `
    <div class="bd-row">
      <span class="bd-name">0${i + 1} ${st.en}<small>${st.th}</small></span>
      <div class="bd-bar"><div data-w="${state.scores[i] / st.max * 100}"></div></div>
      <span class="bd-score">${fmtScore(state.scores[i])} <small>/ ${st.max}</small></span>
    </div>`).join('');

  state.active = false;     // จบรอบแล้ว: ปิดการให้คะแนนเพิ่ม
  showScreen('screen-result');
  saveToBoard(total, time);

  // แอนิเมชันวงแหวนคะแนน และแถบคะแนน
  requestAnimationFrame(() => {
    const ring = $('#score-ring');
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / 1200);
      const eased = 1 - Math.pow(1 - t, 3);
      ring.style.setProperty('--p', (total * eased).toFixed(2));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    $$('#result-breakdown .bd-bar div').forEach(d => { d.style.width = d.dataset.w + '%'; });
  });
}

/* ---------------------------------------------------------
   18) สารานุกรมดาวเคราะห์
   --------------------------------------------------------- */
let modalPlanetIndex = 0;
function renderPlanetGrid() {
  const grid = $('#planet-grid');
  grid.innerHTML = PLANETS.map((p, i) => `
    <button class="planet-card" data-i="${i}" aria-label="ดูข้อมูล${p.th}">
      <span class="pc-no">0${i + 1}</span>
      ${planetHTML(p.id)}
      <span class="pc-name">${p.th}</span>
      <span class="pc-en">${p.en.toUpperCase()}</span>
      <span class="pc-tag">${p.tag}</span>
    </button>`).join('');
  $$('.planet-card', grid).forEach(card => card.addEventListener('click', () => openPlanet(Number(card.dataset.i))));
}
function openPlanet(i) {
  modalPlanetIndex = (i + PLANETS.length) % PLANETS.length;
  const p = PLANETS[modalPlanetIndex];
  $('#pm-visual').innerHTML = planetHTML(p.id);
  $('#pm-order').textContent = `ลำดับที่ ${modalPlanetIndex + 1} จากดวงอาทิตย์`;
  $('#pm-name').textContent = p.th;
  $('#pm-en').textContent = p.en.toUpperCase();
  $('#pm-type').textContent = p.type;
  const item = (title, value, note, cls = '') =>
    `<div class="pd-item ${cls}"><h4>${title}</h4><p>${value}</p>${note ? `<small>${note}</small>` : ''}</div>`;
  $('#pm-body').innerHTML = [
    `<div class="pd-item full"><h4>ลักษณะเด่น</h4><ul>${p.features.map(f => `<li>${f}</li>`).join('')}</ul></div>`,
    item('เส้นผ่านศูนย์กลาง', p.diameter, p.diameterNote),
    item('ระยะห่างเฉลี่ยจากดวงอาทิตย์', p.distance, p.distanceNote),
    item('อุณหภูมิโดยประมาณ', p.temp, p.tempNote),
    item('โคจรรอบดวงอาทิตย์ 1 รอบ', p.orbit, p.orbitNote || 'คาบการโคจร (1 ปีของดาวดวงนี้)'),
    item('หมุนรอบตัวเอง 1 รอบ', p.rotation, p.rotationNote || 'คาบการหมุนรอบตัวเอง'),
    item('ลักษณะบรรยากาศ', p.atmosphere, ''),
    `<div class="pd-item full fact"><h4>★ ข้อเท็จจริงที่น่าสนใจ</h4><p>${p.fact}</p></div>`
  ].join('');
  openModal('#planet-modal');
  $('#planet-modal .modal-card').scrollTop = 0;
}

/* ---------------------------------------------------------
   19) Modal
   --------------------------------------------------------- */
let lastFocus = null;
function openModal(sel) {
  lastFocus = document.activeElement;
  const m = $(sel);
  m.classList.remove('hidden');
  const focusable = m.querySelector('.modal-close, [data-cancel].btn, .btn');
  if (focusable) focusable.focus({ preventScroll: true });
}
function closeModal(sel) {
  $(sel).classList.add('hidden');
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}

/* ---------------------------------------------------------
   20) ระบบสุริยะเคลื่อนไหวในหน้าแรก
   --------------------------------------------------------- */
function buildOrbitSystem() {
  const sys = $('#orbit-system');
  // ขนาดวงโคจรไม่เป็นสัดส่วนจริง (ปรับเพื่อให้มองเห็นทุกดวง)
  const radii = [19, 26, 33, 40, 53, 66, 79, 92];          // % ของเส้นผ่านศูนย์กลาง
  const sizes = [0.022, 0.034, 0.036, 0.028, 0.075, 0.062, 0.046, 0.045]; // สัดส่วนของขนาดระบบ
  const periods = [8, 14, 20, 30, 55, 80, 110, 140];       // วินาทีต่อรอบ (เพื่อการแสดงผล)
  PLANETS.forEach((p, i) => {
    const orbit = document.createElement('div');
    orbit.className = 'orbit';
    orbit.style.width = orbit.style.height = radii[i] + '%';
    orbit.style.animationDuration = periods[i] + 's';
    orbit.style.animationDelay = (-Math.random() * periods[i]) + 's';
    const body = document.createElement('div');
    body.className = 'orbit-body';
    body.innerHTML = planetHTML(p.id);
    const pl = body.firstElementChild;
    pl.style.animationDuration = periods[i] + 's';
    pl.style.animationDelay = orbit.style.animationDelay;
    pl.dataset.size = sizes[i];
    orbit.appendChild(body);
    sys.appendChild(orbit);
  });
  const resize = () => {
    const w = sys.clientWidth;
    $$('.orbit-body .planet', sys).forEach(pl => { pl.style.fontSize = Math.max(7, w * Number(pl.dataset.size)) + 'px'; });
  };
  resize();
  window.addEventListener('resize', resize);
}

/* ---------------------------------------------------------
   21) พื้นหลังดวงดาว (Canvas)
   --------------------------------------------------------- */
function initStarfield() {
  const canvas = $('#starfield');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars = [], w = 0, h = 0, dpr = 1, shooting = null;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(380, (w * h) / 4200));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.3 + 0.2,
      a: Math.random() * 0.6 + 0.3,
      tw: Math.random() * 0.02 + 0.004,
      ph: Math.random() * Math.PI * 2,
      vy: Math.random() * 0.05 + 0.01,
      hue: Math.random() < 0.15 ? (Math.random() < 0.5 ? 200 : 280) : 0
    }));
  };
  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const alpha = reduce ? s.a : s.a * (0.6 + 0.4 * Math.sin(s.ph + t * s.tw * 0.06));
      ctx.fillStyle = s.hue ? `hsla(${s.hue},90%,80%,${alpha})` : `rgba(255,255,255,${alpha})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      if (!reduce) { s.y += s.vy; if (s.y > h + 2) { s.y = -2; s.x = Math.random() * w; } }
    }
    if (!reduce) {
      if (!shooting && Math.random() < 0.003) {
        shooting = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.4, vx: 9 + Math.random() * 4, vy: 4 + Math.random() * 2, life: 1 };
      }
      if (shooting) {
        const s = shooting;
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 10, s.y - s.vy * 10);
        grad.addColorStop(0, `rgba(255,255,255,${s.life})`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = grad; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 10, s.y - s.vy * 10); ctx.stroke();
        s.x += s.vx; s.y += s.vy; s.life -= 0.015;
        if (s.life <= 0 || s.x > w || s.y > h) shooting = null;
      }
      requestAnimationFrame(draw);
    }
  };
  resize();
  window.addEventListener('resize', () => { resize(); if (reduce) draw(0); });
  requestAnimationFrame(draw);
}

/* ---------------------------------------------------------
   22) เชื่อมปุ่มทั้งหมด
   --------------------------------------------------------- */
function bindEvents() {
  // ปุ่มนำทางทั่วไป
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-goto]');
    if (go) { Sound.click(); showScreen(go.dataset.goto); return; }
    const act = e.target.closest('[data-action]');
    if (!act) return;
    const a = act.dataset.action;
    if (a === 'start') { Sound.click(); showRegister(); }
    else if (a === 'home') { Sound.click(); goHome(); }
    else if (a === 'leaderboard') { Sound.click(); showLeaderboard(); }
    else if (a === 'quit') { requestQuit(); }
  });

  // ด่าน 1
  $('#s1-submit').addEventListener('click', submitStage1);
  $('#s1-next').addEventListener('click', () => showStageClear(0));
  // ด่าน 2
  $('#s2-submit').addEventListener('click', submitStage2);
  $('#s2-reset').addEventListener('click', () => {
    if (state.matchSubmitted) return;
    state.match = Object.fromEntries(MATCH_ITEMS.map(m => [m.id, null]));
    state.matchSelected = null;
    renderStage2();
  });
  $('#s2-next').addEventListener('click', () => showStageClear(1));
  // ด่าน 3–4
  $('#quiz-confirm').addEventListener('click', confirmAnswer);
  $('#quiz-next').addEventListener('click', nextQuestion);
  // หน้าผ่านด่าน -> แผนที่ภารกิจ
  $('#clear-next').addEventListener('click', () => {
    Sound.click();
    state.current = state.scores.findIndex(v => v === null);
    updateHUD();
    renderMap();
    showScreen('screen-map');
  });
  $('#victory-next').addEventListener('click', () => { Sound.click(); showResult(); });

  // Modal ดาวเคราะห์
  $$('#planet-modal [data-close]').forEach(el => el.addEventListener('click', () => closeModal('#planet-modal')));
  $('#pm-prev').addEventListener('click', () => openPlanet(modalPlanetIndex - 1));
  $('#pm-next').addEventListener('click', () => openPlanet(modalPlanetIndex + 1));
  // Modal ยืนยันออก
  $$('#confirm-modal [data-cancel]').forEach(el => el.addEventListener('click', () => closeModal('#confirm-modal')));
  $('#cm-ok').addEventListener('click', () => { closeModal('#confirm-modal'); goHome(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$('#planet-modal').classList.contains('hidden')) closeModal('#planet-modal');
      if (!$('#confirm-modal').classList.contains('hidden')) closeModal('#confirm-modal');
    }
    if (!$('#planet-modal').classList.contains('hidden')) {
      if (e.key === 'ArrowRight') openPlanet(modalPlanetIndex + 1);
      if (e.key === 'ArrowLeft') openPlanet(modalPlanetIndex - 1);
    }
  });

  // ลงทะเบียน / ตารางอันดับ
  $('#reg-form').addEventListener('submit', submitRegister);
  $$('#reg-form input, #reg-form select').forEach(el => el.addEventListener('input', () => el.classList.remove('invalid')));
  $('#lb-room').addEventListener('change', renderLeaderboard);
  $('#lb-search').addEventListener('input', renderLeaderboard);
  $('#lb-copy').addEventListener('click', copyLeaderboard);
  $('#lb-body').addEventListener('click', e => {
    const b = e.target.closest('.del-btn');
    if (b) deleteBoardEntry(b.dataset.doc, b.dataset.key);
  });

  // เสียง
  $('#sound-toggle').addEventListener('click', () => {
    Sound.enabled = !Sound.enabled;
    localStorage.setItem(SOUND_KEY, Sound.enabled ? 'on' : 'off');
    updateSoundButton();
    if (Sound.enabled) Sound.click();
  });

  // เตือนก่อนปิดหน้าเว็บระหว่างเล่น
  window.addEventListener('beforeunload', e => {
    if (state.active && state.scores.some(v => v !== null)) { e.preventDefault(); e.returnValue = ''; }
  });
}


/* ---------------------------------------------------------
   22.5) ลงทะเบียนผู้เล่น
   --------------------------------------------------------- */
function cleanText(v, max) {
  return String(v || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim()
    .replace(/^[=+\-@]+/, '').slice(0, max);   // ตรงกับการทำความสะอาดฝั่ง Google Sheets
}
function showRegister() {
  let last = state.player;
  if (!last) { try { last = JSON.parse(localStorage.getItem(PLAYER_KEY)); } catch (_) { last = null; } }
  const f = $('#reg-form');
  f.reset();
  $('#reg-error').classList.add('hidden');
  $$('.invalid', f).forEach(el => el.classList.remove('invalid'));
  if (last && last.first) {
    $('#reg-first').value = last.first;
    $('#reg-last').value = last.last || '';
    const m = /^(.*)\/(\d+)$/.exec(last.room || '');
    if (m) { $('#reg-grade').value = m[1]; $('#reg-room').value = m[2]; }
  }
  showScreen('screen-register');
}
function submitRegister(e) {
  e.preventDefault();
  const first = cleanText($('#reg-first').value, 40);
  const last = cleanText($('#reg-last').value, 40);
  const grade = $('#reg-grade').value;
  const roomNo = parseInt($('#reg-room').value, 10);
  const errs = [];
  const mark = (id, bad) => $(id).classList.toggle('invalid', bad);
  mark('#reg-first', !first); if (!first) errs.push('ชื่อ');
  mark('#reg-last', !last); if (!last) errs.push('นามสกุล');
  mark('#reg-grade', !grade); if (!grade) errs.push('ระดับชั้น');
  const roomBad = !(roomNo >= 1 && roomNo <= 99);
  mark('#reg-room', roomBad); if (roomBad) errs.push('ห้อง (ตัวเลข 1–99)');
  const errBox = $('#reg-error');
  if (errs.length) {
    errBox.textContent = 'กรุณากรอก: ' + errs.join(', ');
    errBox.classList.remove('hidden');
    Sound.wrong();
    const firstBad = $('#reg-form .invalid'); if (firstBad) firstBad.focus();
    return;
  }
  errBox.classList.add('hidden');
  state.player = { first, last, room: `${grade}/${roomNo}` };
  try { localStorage.setItem(PLAYER_KEY, JSON.stringify(state.player)); } catch (_) {}
  Sound.click();
  startGame();
}
const playerKey = p => [p.first, p.last, p.room].map(x => String(x).toLowerCase().replace(/\s+/g, ' ').trim()).join('|');

/* ---------------------------------------------------------
   22.6) ตารางอันดับ (Leaderboard)
   ออนไลน์: เมื่อเปิดผ่านลิงก์ Claude จะใช้ฐานข้อมูลร่วม (db) ทุกคนเห็นคะแนนเดียวกัน
            โครงสร้าง: scores/<id ผู้ใช้> = { entries: { <ชื่อ|นามสกุล|ห้อง>: {...} } }
   ในเครื่อง: เมื่อเปิดไฟล์ index.html โดยตรง จะเก็บใน localStorage ของเครื่องนั้น
   --------------------------------------------------------- */
const Board = {
  mode: 'pending',     // 'pending' | 'sheet' | 'online' | 'local'
  sheetRows: [], pollId: null, lastLoad: 0,
  db: null, uid: null, isAdmin: false, readOnly: false,
  docs: {},            // online: docId -> entries
  loaded: false, error: '',
  ready: null,
  init() {
    this.ready = (async () => {
      const api = window.claude;
      const inClaude = !!(api && typeof api.use === 'function');
      if (SHEET_API_URL && !inClaude) { this.mode = 'sheet'; await this.sheetLoad(); return; }
      if (!inClaude) { this.toLocal(); return; }
      const timeout = ms => new Promise(r => setTimeout(() => r(null), ms));
      const db = await Promise.race([api.use('db').catch(() => null), timeout(15000)]);
      if (!db) { this.toLocal(); return; }
      this.db = db;
      this.mode = 'online';
      try {
        const user = await Promise.race([api.use('user').catch(() => null), timeout(8000)]);
        if (user) {
          this.uid = await user.id();
          this.isAdmin = !!(await user.canEdit());
          if ((await user.can('data.write')) === false && !this.isAdmin) this.readOnly = true;
        }
      } catch (_) {}
      this.subscribe();
    })();
    return this.ready;
  },
  toLocal() { this.mode = 'local'; this.loaded = true; this.refresh(); },
  // ---- Google Sheets ----
  async sheetFetch(opts) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    try {
      let res;
      try {
        res = await fetch(SHEET_API_URL, Object.assign({ signal: ctrl.signal, redirect: 'follow', cache: 'no-store' }, opts));
      } catch (err) {
        throw new Error(err && err.name === 'AbortError'
          ? 'Google Sheets ตอบช้าเกินไป ลองใหม่อีกครั้ง'
          : 'เข้าถึง Web App ไม่ได้ — ตรวจว่าตั้ง Who has access เป็น Anyone แล้ว Deploy เป็น New version และอินเทอร์เน็ตใช้งานได้');
      }
      if (!res.ok) throw new Error('Web App ตอบกลับ HTTP ' + res.status + ' — ตรวจ URL /exec และการ Deploy');
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch (_) {
        throw new Error('Web App ตอบกลับเป็นหน้าเว็บแทนข้อมูล — สคริปต์ยังไม่ได้ Deploy โค้ดล่าสุด หรือยังไม่ได้ตั้ง Who has access เป็น Anyone');
      }
      if (!data || data.ok !== true) throw new Error('สคริปต์แจ้งข้อผิดพลาด: ' + cleanText((data && data.error) || 'unknown', 160));
      return data;
    } finally { clearTimeout(t); }
  },
  async sheetLoad() {
    try {
      const data = await this.sheetFetch({ method: 'GET' });
      this.sheetRows = Array.isArray(data.rows) ? data.rows : [];
      this.error = '';
      this.lastLoad = Date.now();
    } catch (err) {
      this.error = 'เชื่อมต่อตารางออนไลน์ไม่ได้: ' + (err && err.message || err);
      console.warn('[PLANET MASTER] leaderboard load failed:', err);
    }
    this.loaded = true;
    this.refresh();
  },
  startPolling() {
    if (this.mode !== 'sheet' || this.pollId) return;
    this.pollId = setInterval(() => {
      if (!$('#screen-leaderboard').classList.contains('active')) { this.stopPolling(); return; }
      this.sheetLoad();
    }, 15000);
  },
  stopPolling() { clearInterval(this.pollId); this.pollId = null; },
  subscribe() {
    const timer = setTimeout(() => { if (!this.loaded) { this.error = 'ยังเชื่อมต่อฐานข้อมูลไม่ได้ ข้อมูลอาจยังไม่ครบ'; this.refresh(); } }, 10000);
    this.db.collection(BOARD_COLLECTION).onSnapshot(snap => {
      const docs = {};
      snap.docs.forEach(d => { const data = d.data(); if (data && data.entries && typeof data.entries === 'object') docs[d.id] = data.entries; });
      this.docs = docs;
      if (!snap.metadata.fromCache) { this.loaded = true; this.error = ''; clearTimeout(timer); }
      this.refresh();
    }, err => {
      clearTimeout(timer);
      this.loaded = true;
      this.error = 'โหลดตารางออนไลน์ไม่ได้ (' + (err && err.code || 'error') + ') — แสดงคะแนนในเครื่องนี้แทน';
      this.mode = 'local';
      this.refresh();
    });
  },
  localEntries() {
    try { const v = JSON.parse(localStorage.getItem(LOCAL_BOARD_KEY)); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; }
  },
  // รวมทุกแถวเป็นรายการเดียว (เก็บผลดีที่สุดของแต่ละคน)
  rows() {
    const sources = this.mode === 'online' ? this.docs
      : this.mode === 'sheet' ? { sheet: Object.fromEntries(this.sheetRows.map((r, i) => ['r' + i, r])) }
      : { local: this.localEntries() };
    const best = new Map();
    for (const docId in sources) {
      const entries = sources[docId];
      for (const key in entries) {
        const r = sanitizeEntry(entries[key]);
        if (!r) continue;
        r.doc = docId; r.key = key;
        const k = playerKey(r);
        const cur = best.get(k);
        if (!cur) best.set(k, r);
        else if (better(r, cur)) best.set(k, Object.assign(r, { plays: Math.max(r.plays, cur.plays) }));
      }
    }
    return [...best.values()].sort((a, b) => b.score - a.score || a.time - b.time || a.date.localeCompare(b.date));
  },
  refresh() {
    if ($('#screen-leaderboard').classList.contains('active')) renderLeaderboard();
  }
};
function better(a, b) { return a.score > b.score || (a.score === b.score && a.time < b.time); }
function sanitizeEntry(e) {
  if (!e || typeof e !== 'object') return null;
  const score = Number(e.score), time = Number(e.time);
  if (!isFinite(score) || score < 0 || score > 100 || !isFinite(time) || time < 0) return null;
  const first = cleanText(e.first, 40), last = cleanText(e.last, 40), room = cleanText(e.room, 12);
  if (!first) return null;
  return { first, last, room, score: Math.round(score * 10) / 10, time, date: String(e.date || ''), plays: Math.max(1, parseInt(e.plays, 10) || 1) };
}
function mergeEntry(entries, p, score, time) {
  const key = playerKey(p);
  const now = new Date().toISOString();
  const prev = sanitizeEntry(entries[key]);
  let improved = true;
  let rec = { first: p.first, last: p.last, room: p.room, score, time, date: now, plays: 1, lastScore: score };
  if (prev) {
    improved = better({ score, time }, prev);
    rec = improved
      ? { ...rec, plays: prev.plays + 1 }
      : { ...prev, plays: prev.plays + 1, lastScore: score, lastDate: now };
    delete rec.doc; delete rec.key;
  }
  entries[key] = rec;
  return improved;
}

async function saveToBoard(score, time) {
  const box = $('#result-save');
  const p = state.player;
  if (!p) { box.textContent = ''; return; }
  box.className = 'save-box';
  box.textContent = 'กำลังบันทึกคะแนนลงตารางอันดับ…';
  if (Board.mode === 'pending') {
    await Promise.race([Board.ready, new Promise(r => setTimeout(r, 15000))]);
    if (Board.mode === 'pending') Board.toLocal();
  }
  let where = 'local', improved, failReason = '';
  if (Board.mode === 'sheet') {
    try {
      // ส่งแบบ text/plain เพื่อให้ Google Apps Script รับได้โดยไม่ติด CORS preflight
      const data = await Board.sheetFetch({ method: 'POST', body: JSON.stringify({ first: p.first, last: p.last, room: p.room, score, time }) });
      Board.sheetRows = Array.isArray(data.rows) ? data.rows : Board.sheetRows;
      Board.lastLoad = Date.now();
      Board.error = '';
      improved = data.improved;
      where = 'sheet';
    } catch (err) {
      failReason = (err && err.message) || 'เชื่อมต่อ Google Sheets ไม่ได้';
      console.warn('[PLANET MASTER] save failed:', err);
    }
  } else if (Board.mode === 'online' && Board.uid && !Board.readOnly) {
    try {
      const ref = Board.db.doc(`${BOARD_COLLECTION}/${Board.uid}`);
      const snap = await ref.get();
      const data = snap.exists ? snap.data() : null;
      const entries = data && data.entries && typeof data.entries === 'object' ? JSON.parse(JSON.stringify(data.entries)) : {};
      improved = mergeEntry(entries, p, score, time);
      await ref.set({ entries });
      where = 'online';
    } catch (err) {
      failReason = err && err.code === 'invalid_argument' ? 'บัญชีนี้มีสิทธิ์ดูอย่างเดียว' : 'เชื่อมต่อฐานข้อมูลไม่ได้';
    }
  } else if (Board.mode === 'online') {
    failReason = Board.uid ? 'บัญชีนี้มีสิทธิ์ดูอย่างเดียว' : 'ยังไม่ได้เข้าสู่ระบบ Claude';
  }
  if (failReason && Board.mode === 'online' && PUBLIC_GAME_URL) failReason += ` — เล่นที่ ${PUBLIC_GAME_URL} เพื่อบันทึกคะแนนออนไลน์`;
  if (where === 'local') {
    const entries = Board.localEntries();
    improved = mergeEntry(entries, p, score, time);
    try { localStorage.setItem(LOCAL_BOARD_KEY, JSON.stringify(entries)); } catch (_) {}
  }
  // หาอันดับของผู้เล่น (คำนวณจากข้อมูลล่าสุด)
  if (where === 'online') {
    const entries = Object.assign({}, Board.docs[Board.uid] || {});
    mergeEntry(entries, p, score, time);
    Board.docs = Object.assign({}, Board.docs, { [Board.uid]: entries });
  }
  const viewMode = Board.mode;
  if (where === 'local' && (viewMode === 'online' || viewMode === 'sheet')) Board.mode = 'local';
  const rows = Board.rows();
  Board.mode = viewMode;
  const idx = rows.findIndex(r => playerKey(r) === playerKey(p));
  const name = `${p.first} ${p.last} (${p.room})`;
  box.className = 'save-box ' + (failReason ? 'warn' : 'ok');
  box.innerHTML = '';
  const line = document.createElement('span');
  line.textContent = (where === 'online' || where === 'sheet' ? '✓ บันทึกลงตารางอันดับออนไลน์แล้ว: ' : (failReason ? `คะแนนยังไม่ขึ้นตารางอันดับออนไลน์ (${failReason}) จึงเก็บไว้ในเครื่องนี้แทน: ` : '✓ บันทึกลงตารางอันดับในเครื่องนี้แล้ว: ')) + name + ' ';
  box.appendChild(line);
  if (idx >= 0 && !failReason) {
    const b = document.createElement('b');
    b.textContent = `อันดับที่ ${idx + 1} จาก ${rows.length} คน`;
    box.appendChild(b);
  }
  if (improved === false) {
    const s = document.createElement('span');
    s.textContent = ' (ตารางยังคงใช้คะแนนที่ดีที่สุดเดิมของคุณ)';
    box.appendChild(s);
  }
  Board.refresh();
}

function showLeaderboard() {
  $('#lb-search').value = '';
  showScreen('screen-leaderboard');
  renderLeaderboard();
  if (Board.mode === 'sheet') { Board.sheetLoad(); Board.startPolling(); }
}
function computeRanks(rows) {
  let rank = 0;
  return rows.map((r, i) => {
    if (i === 0 || r.score !== rows[i - 1].score || r.time !== rows[i - 1].time) rank = i + 1;
    return rank;
  });
}
function renderLeaderboard() {
  const status = $('#lb-status');
  status.className = 'lb-status ' + (Board.mode === 'sheet' ? (Board.error ? 'local' : 'online') : Board.mode);
  const msg = Board.mode === 'pending' ? 'กำลังเชื่อมต่อตารางคะแนน…'
    : Board.mode === 'sheet'
      ? (Board.lastLoad ? 'ตารางอันดับออนไลน์ — ทุกคนที่เล่นเห็นตารางเดียวกัน (รีเฟรชอัตโนมัติทุก 15 วินาที)'
        : Board.error ? '⚠ ตารางอันดับออนไลน์ยังใช้งานไม่ได้' : 'กำลังโหลดตารางอันดับออนไลน์…')
    : Board.mode === 'online'
      ? (Board.loaded ? 'ตารางอันดับออนไลน์ — ผู้เล่นทุกคนเห็นตารางเดียวกันและอัปเดตอัตโนมัติ' : 'กำลังโหลดตารางอันดับออนไลน์…')
      : 'ตารางอันดับในเครื่องนี้ — แสดงคะแนนของทุกคนที่เล่นบนอุปกรณ์/เบราว์เซอร์นี้';
  const claudeNote = Board.mode === 'online' && PUBLIC_GAME_URL ? ` · ตารางรวมของทุกคนอยู่ที่ ${PUBLIC_GAME_URL}` : '';
  status.innerHTML = '<span class="dot"></span>';
  const txt = document.createElement('span');
  txt.textContent = msg + claudeNote + (Board.error ? ' · ' + Board.error : '');
  status.appendChild(txt);

  const all = Board.rows();
  const ranks = computeRanks(all);
  // ตัวเลือกห้อง
  const sel = $('#lb-room');
  const curRoom = sel.value;
  const rooms = [...new Set(all.map(r => r.room).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'th', { numeric: true }));
  sel.innerHTML = '<option value="">ทุกห้อง</option>';
  rooms.forEach(r => { const o = document.createElement('option'); o.value = r; o.textContent = r; sel.appendChild(o); });
  sel.value = rooms.includes(curRoom) ? curRoom : '';

  const q = $('#lb-search').value.trim().toLowerCase();
  const room = sel.value;
  // อันดับภายในห้องเมื่อกรองห้อง, อันดับรวมเมื่อไม่กรอง
  let list = all.map((r, i) => ({ r, rank: ranks[i] }));
  if (room) {
    const inRoom = all.filter(r => r.room === room);
    const rr = computeRanks(inRoom);
    list = inRoom.map((r, i) => ({ r, rank: rr[i] }));
  }
  const filtered = q ? list.filter(x => (`${x.r.first} ${x.r.last}`).toLowerCase().includes(q)) : list;
  const meKey = state.player ? playerKey(state.player) : '';

  // โพเดียม 3 อันดับแรก (ไม่แสดงเมื่อค้นหา)
  const podium = $('#lb-podium');
  podium.innerHTML = '';
  if (!q && list.length) {
    [0, 1, 2].forEach(i => {
      const x = list[i];
      const d = document.createElement('div');
      d.className = `pod p${i + 1}` + (x ? '' : ' empty');
      const medal = document.createElement('span'); medal.className = 'medal'; medal.textContent = x ? x.rank : i + 1;
      const nm = document.createElement('span'); nm.className = 'pod-name'; nm.textContent = x ? `${x.r.first} ${x.r.last}` : '—';
      const rm = document.createElement('span'); rm.className = 'pod-room'; rm.textContent = x ? x.r.room : 'ว่าง';
      const sc = document.createElement('span'); sc.className = 'pod-score';
      sc.innerHTML = x ? `${escapeHTML(fmtScore(x.r.score))}<small>/100</small>` : '';
      d.append(medal, nm, rm, sc);
      podium.appendChild(d);
    });
  }

  const body = $('#lb-body');
  body.innerHTML = '';
  filtered.forEach(({ r, rank }) => {
    const tr = document.createElement('tr');
    if (meKey && playerKey(r) === meKey) tr.className = 'me';
    const td = (cls, text) => { const c = document.createElement('td'); c.className = cls; c.textContent = text; return c; };
    const nameTd = td('c-name', `${r.first} ${r.last}`);
    const sub = document.createElement('span'); sub.className = 'sub-room'; sub.textContent = r.room;
    nameTd.appendChild(sub);
    const rk = getRank(r.score);
    const tag = document.createElement('span'); tag.className = 'rank-tag ' + rk.cls; tag.textContent = rk.en;
    nameTd.appendChild(tag);
    if (Board.isAdmin && Board.mode === 'online') {
      const del = document.createElement('button');
      del.className = 'del-btn'; del.textContent = 'ลบ';
      del.dataset.doc = r.doc; del.dataset.key = r.key;
      del.setAttribute('aria-label', `ลบคะแนนของ ${r.first} ${r.last}`);
      nameTd.appendChild(del);
    }
    tr.append(td('c-rank', rank <= 3 ? ['🥇', '🥈', '🥉'][rank - 1] : String(rank)), nameTd, td('c-room', r.room),
      td('c-score', fmtScore(r.score)), td('c-time', fmtTime(r.time)), td('c-plays', r.plays + ' ครั้ง'));
    body.appendChild(tr);
  });
  $('#lb-empty').classList.toggle('hidden', filtered.length > 0);
  $('#lb-empty').textContent = list.length ? 'ไม่พบชื่อที่ค้นหา' : 'ยังไม่มีคะแนนในตาราง — มาเป็นคนแรกกันเลย!';
}
async function deleteBoardEntry(docId, key) {
  if (!Board.isAdmin || Board.mode !== 'online' || !docId) return;
  const entries = Object.assign({}, Board.docs[docId] || {});
  const e = sanitizeEntry(entries[key]);
  if (!e) return;
  // confirm() ใช้ไม่ได้ในกรอบ artifact จึงให้กดซ้ำเพื่อยืนยัน
  const btn = $(`#lb-body .del-btn[data-doc="${CSS.escape(docId)}"][data-key="${CSS.escape(key)}"]`);
  if (btn && !btn.dataset.armed) { btn.dataset.armed = '1'; btn.textContent = 'กดอีกครั้งเพื่อลบ'; return; }
  delete entries[key];
  try {
    await Board.db.doc(`${BOARD_COLLECTION}/${docId}`).set({ entries });
    toast(`ลบคะแนนของ ${e.first} ${e.last} แล้ว`);
  } catch (err) {
    toast('ลบไม่ได้: ' + (err && err.code || 'error'));
  }
}
async function copyLeaderboard() {
  const rows = Board.rows();
  const ranks = computeRanks(rows);
  const text = ['อันดับ\tชื่อ\tนามสกุล\tห้อง\tคะแนน\tเวลา\tจำนวนครั้ง']
    .concat(rows.map((r, i) => [ranks[i], r.first, r.last, r.room, fmtScore(r.score), fmtTime(r.time), r.plays].join('\t'))).join('\n');
  try { await navigator.clipboard.writeText(text); toast('คัดลอกตารางแล้ว วางใน Excel / Google Sheets ได้เลย'); }
  catch (_) { toast('คัดลอกไม่ได้ในเบราว์เซอร์นี้'); }
}

/* ---------------------------------------------------------
   23) เริ่มต้นระบบ
   --------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  buildOrbitSystem();
  renderPlanetGrid();
  renderBestScore();
  updateSoundButton();
  bindEvents();
  Board.init();
});
