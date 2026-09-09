# Historical Research Pilot: Thailand Industrial Signals 2024-2026

วันที่ทำ pilot: 8 กันยายน 2026
Local data file: `boring-boiler/.local/data.json`
Import script: `boring-boiler/server/import-historical-pilot.js`
Review status ของทุก project ที่ import: `NEEDS_REVIEW`

## 1. วิธีวิจัย

Pilot นี้ทดสอบว่า ถ้า Boring Boiler ทำงานอยู่ในช่วงประมาณกันยายน 2024 ถึงกันยายน 2026 ระบบจะเห็นสัญญาณโครงการอุตสาหกรรมในไทยเร็วพอให้ Ekathit / ProThai / Privilege Biksons เข้าไปคุยเชิง commercial ได้หรือไม่

หลักคิดคือ project-centric ไม่ใช่ news aggregator หนึ่ง project อาจมีหลาย signals และทุก source fact ต้องแยกจาก analyst inference เสมอ

อุตสาหกรรมที่ให้ priority คือ sugar, ethanol/distillery, Biomass, Cogeneration, palm/agro-industrial processing, paper/pulp และ RDF/waste-to-energy แต่ไม่ได้ตัด sector อื่นทิ้งโดยอัตโนมัติ โอกาส Boiler, ESP และ Boiler+ESP ถูกประเมินตาม `INTELLIGENCE-SPECIFICATION.md` และ capability evidence ใน `docs/PRIVILEGE-EVIDENCE.md`

ข้อมูลที่ import เป็น historical research record ไม่ใช่ live monitored lead และไม่ถูกใช้สร้าง dashboard urgency หรือ alert ปัจจุบัน

## 2. Sources ที่ค้นและใช้

แหล่งข้อมูลที่ค้นเน้น primary/authoritative sources เช่น BOI, SET/company disclosure, annual report, multilateral project disclosure, supplier announcement, EPC/construction project page และ industrial/business news ที่เปิดดู source ได้จริง

Source families ที่ใช้ใน pilot:

- Thailand BOI investment approval release ผ่าน PRNewswire: biochemicals, Steam/electricity, Biomass และ waste-power projects
- Thachang Green Energy (TGE) public investor/project disclosures สำหรับ community waste-to-energy projects
- AIIB และ ADB Gulf Industrial Waste to Energy project disclosures
- ANDRITZ supplier announcement สำหรับ NPS Group / Double A recovery boiler, ESP และ evaporation plant
- Lam Soon (Thailand) / UPOIC Q1 2026 management discussion สำหรับ Empty Fruit Bunch Boiler project
- PTG Energy annual report สำหรับ Ban Phru RDF/solid-waste energy development
- Bangkok public reporting สำหรับ On Nut และ Nong Khaem waste-to-energy plants
- Sarens project announcement สำหรับ Gulf Chiang Mai WTE

Search ที่ตรวจแล้วไม่ได้ import ได้แก่ GETABEC-related Thai biomass/boiler project terms, generic boiler supplier news, sugar/ethanol expansion ที่ไม่มี project-specific evidence, industrial investment headlines กว้างๆ และบทความที่เปิด source underlying ไม่ได้พอสำหรับใช้เป็น evidence

## 3. Candidate Counts

Candidate signals ที่ review: ประมาณ 43
Rejected as noise หรือ evidence ไม่พอ: 16
Unique projects imported: 27
Signals imported: 27
Open alerts created by import: 0

Pilot หยุดต่ำกว่า 30 projects ตามขอบเขตที่ตั้งไว้ คุณภาพและ evidence ที่ trace ได้สำคัญกว่าการเติมจำนวนให้เต็ม

## 4. Project List ที่ Import

| Project | Source signal | Earliest useful signal | Stage | Timing | Opportunity | Fit | Review note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| National Power Plant 12 biomass electricity and steam project | BOI approval | 17 Jun 2024 | DEVELOPING | EARLY | COGENERATION | HIGH | มี Steam ชัดเจนพอเป็น useful signal แต่ยังไม่มี pressure/temperature/supplier |
| SCG Group electricity and steam cogeneration | BOI approval | 17 Jun 2024 | DEVELOPING | EARLY | COGENERATION | MEDIUM | Steam/Cogeneration signal แข็งแรง แต่ asset และ package ยังไม่ชัด |
| Super Earth Energy 8 municipal waste power plant, Nonthaburi | BOI approval | 17 Jun 2024 | DEVELOPING | EARLY | WASTE_TO_ENERGY | MEDIUM | WTE demand เป็นไปได้ แต่ source ไม่ระบุ Boiler/ESP |
| Braskem Siam bio-ethylene plant | BOI approval | 17 Jun 2024 | WATCHING | EARLY | NEW_BOILER inference | UNKNOWN | เคสฝึกความระวัง: chemical investment ไม่ใช่ boiler evidence โดยตัวมันเอง |
| TES SKW Sa Kaeo community WTE | TGE disclosure | 2025 disclosure window | DEVELOPING | EARLY | WASTE_TO_ENERGY | MEDIUM | ควรตามต่อเรื่อง EIA/PPA/EPC/package |
| TES RBR Ratchaburi community WTE | TGE disclosure | 2025 disclosure window | DEVELOPING | EARLY | WASTE_TO_ENERGY | MEDIUM | source family เดียวกัน แต่แยก project ตาม code/province |
| TES CPN Chumphon community WTE | TGE disclosure | 2025 disclosure window | DEVELOPING | EARLY | WASTE_TO_ENERGY | MEDIUM | Boiler/ESP package ยังไม่ทราบ |
| TES TCN Tha Chin community WTE | TGE disclosure | 2025 disclosure window | DEVELOPING | EARLY | WASTE_TO_ENERGY | MEDIUM | ควรตาม later investment/EPC evidence |
| TES CNT Chai Nat community WTE | TGE press disclosure | 10 Jul 2024 | DEVELOPING | EARLY | WASTE_TO_ENERGY | MEDIUM | selection signal แต่ยังไม่มี equipment package detail |
| Power Watt 2 IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Power Watt 1 IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Green Scene Energy IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Thorsaeng Energy IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Khiang Kan Energy IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Phan Saeng Dao IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Proudkwan Power IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Green Care Energy IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Phraofa Power IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Me Preme Energy IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| The Prao Power IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| Meekwan Power IWTE plant | AIIB/ADB Gulf IWTE disclosure | 2026 project disclosure | DEVELOPING | OPEN_WINDOW | WASTE_TO_ENERGY | MEDIUM | borrower ชัด แต่ site ยัง ambiguous |
| NPS / Double A recovery boiler, ESP and evaporation plant | ANDRITZ announcement | 28 May 2026 | PROCUREMENT | LATE | NEW_BOILER / ESP relevance | UNKNOWN | direct Boiler/ESP evidence แต่ supplier ถูกประกาศแล้ว |
| UPOIC Empty Fruit Bunch Boiler project | Lam Soon/UPOIC Q1 2026 MD&A | 8 May 2026 | DEVELOPING | OPEN_WINDOW | NEW_BOILER | HIGH | direct Boiler project แต่ยังต้อง qualify duty/supplier/battery limit |
| PTG Ban Phru RDF development | PTG annual report | 31 Mar 2026 | DEVELOPING | EARLY | WASTE_TO_ENERGY | MEDIUM | RDF/energy link มีประโยชน์ แต่ thermal package ยังไม่ explicit |
| Bangkok On Nut WTE plant | Bangkok public reporting | 19 May 2026 | DEVELOPING | LATE | WASTE_TO_ENERGY | MEDIUM | อาจช้าไปสำหรับ core package แต่มีประโยชน์ต่อ municipal WTE tracking |
| Bangkok Nong Khaem second WTE plant | Bangkok public reporting | 19 May 2026 | DEVELOPING | LATE | WASTE_TO_ENERGY | MEDIUM | owner เดียวกัน แต่คนละ site จึงแยก project |
| Gulf Chiang Mai WTE | Sarens project announcement | 23 Sep 2025 | PROCUREMENT | LATE | WASTE_TO_ENERGY | MEDIUM | construction-stage source เหมาะเป็น benchmark ของ too-late case |

## 5. Earliest Useful Signal และ Later Evidence

Early useful signals ที่ชัดสุดคือ BOI/TGE/AIIB-style project formation events เพราะทำให้เห็นว่า investment หรือ program เริ่มเป็นรูปเป็นร่างก่อนที่ equipment detail จะ public ค่า commercial หลักของ signal กลุ่มนี้คือ watch/qualify ไม่ใช่ immediate sales action

Direct signals ที่ชัดสุดคือ NPS / Double A และ UPOIC เคส NPS ชัดแต่ช้าไปสำหรับ recovery boiler/ESP package ที่ named supplier ประกาศแล้ว ส่วน UPOIC เป็นเคสที่ดีที่สุดสำหรับ current-style qualification เพราะ source ระบุ EFB Boiler project ที่กำลังดำเนินงาน แต่ยังไม่ระบุ supplier, TPH, pressure, temperature, fuel-handling และ emissions scope

Lead time ยังไม่ควรคำนวณแบบมั่นใจในหลายเคส เพราะ public sources ไม่ได้ให้ทั้ง earliest useful signal และ procurement/EPC commitment date ครบถ้วน เคส NPS มี useful lead time จาก supplier announcement แทบเป็นศูนย์ ต้องหา owner-side signal ก่อนหน้านั้นใน iteration ถัดไป

## 6. Too Early, Too Late, Ambiguous

Too early:

- Braskem Siam bio-ethylene plant: investment จริง แต่ไม่มี evidence ของ Boiler/Steam/ESP package
- TGE Ubon Ratchathani pipeline item ถูก review แล้วแต่ไม่ import เพราะ evidence ที่ retain ได้อ่อนกว่า pilot cases อื่น
- BOI steam/cogen approvals: เป็น useful watch signals แต่ยังไม่ใช่ contact-now ถ้าไม่มี package definition

Too late:

- NPS / Double A recovery boiler: supplier award ทำให้ core package ช้าไป
- Gulf Chiang Mai WTE: construction-stage source บอกว่าหลาย package อาจ committed แล้ว
- Bangkok On Nut และ Nong Khaem WTE additions: public reporting น่าจะช้าไปสำหรับ core thermal technology

Ambiguous:

- Gulf IWTE 12-project program: borrower companies ถูกระบุชื่อ และ program มี combined capacity/PPA context แต่ยังไม่เห็น individual plant locations และ package identities จึง import เป็น 12 ambiguous identity records เพื่อ enrich ต่อภายหลัง

Possible duplicate cases:

- Bangkok On Nut และ Nong Khaem ใช้ municipal owner และ source เดียวกัน แต่คนละ site
- TGE records ใช้ sponsor/source family เดียวกัน แต่แยกด้วย project code/province
- Gulf IWTE records ใช้ financing disclosure เดียวกัน แต่แยกด้วย borrower name ต้อง validate site-level ต่อ

## 7. Public Data Gaps

ช่องว่างข้อมูลที่เจอบ่อย:

- Boiler TPH, pressure, temperature และ technology
- ESP เทียบกับ baghouse หรือ flue-gas-control package อื่น
- EPC contractor และ equipment-package award status
- plant coordinates หรือ exact site สำหรับ program-level disclosures
- Procurement deadline, shortlist status และ commercial entry window ที่ยังเหลือ
- relationship context กับ Ekathit / ProThai / Privilege

ค่า UNKNOWN ถูกเก็บไว้ใน technical requirements ตามจริง ไม่ถูกแปลงเป็นตัวเลขสมมติ

## 8. Recommendations For Tuning

ยังไม่ควรเปลี่ยน Intelligence Specification อัตโนมัติ ข้อเสนอสำหรับให้ Ekathit review:

- เพิ่ม marker เช่น `POSSIBLE_DUPLICATE` หรือ `AMBIGUOUS_PROGRAM_SITE` สำหรับ financing/program disclosures แบบ Gulf IWTE
- เพิ่ม report view หรือ drawer section สำหรับ opportunity assessments เพราะ data มี field สำคัญที่ V1 UI ยังโชว์ไม่ครบ
- เพิ่ม source-review queue ก่อน future bulk import เพื่อ resolve site identity ก่อนสร้าง duplicate project rows
- เพิ่ม relationship enrichment เฉพาะจากข้อมูลที่ Ekathit ให้เอง public research ไม่ควรเดา contacts/meetings
- สำหรับ historical research ให้แยก “signal useful at the time” ออกจาก “actionable today” ใน dashboard view รอบต่อไป

## 9. Validation Notes

ผล import:

- 27 historical research projects
- 27 historical source signals
- 27 projects default เป็น `NEEDS_REVIEW`
- 0 new alerts
- 12 ambiguous identity records สำหรับ Gulf IWTE project companies
- 27 opportunities ยังเก็บ technical duty เป็น UNKNOWN เพราะ source ไม่ได้ระบุ engineering detail พอ

Local workspace ตอนนี้มี 12 demo projects และ 27 historical research records UI แสดง historical records เป็น “ข้อมูลวิจัยจริง” และ Settings แสดงจำนวน demo/historical แยกกัน

Schema v3 เพิ่ม weekly cadence metadata, `last_meaningful_change_at`, signal first/last detection metadata และ contact route defaults ให้ทุก historical project โดยยังไม่เดา responsible person หรือ My Contact จาก public research ข้อมูล contact จึงว่างไว้จนกว่า Ekathit หรือแหล่งที่เชื่อถือได้จะให้ข้อมูลโดยตรง
