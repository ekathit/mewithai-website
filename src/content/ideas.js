export const topics = {
  aiWork: { en: 'AI & Work', th: 'AI กับการทำงาน' },
  automation: { en: 'Automation', th: 'Automation' },
  workflow: { en: 'AI Business Workflow', th: 'AI Business Workflow' },
  website: { en: 'Website', th: 'Website' },
  thinking: { en: 'Thinking with AI', th: 'คิดร่วมกับ AI' },
}

export const ideas = [
  {
    slug: 'automation-vs-ai-business-workflow', topic: 'workflow', date: '2026-08-14', updated: '2026-08-14', minutes: 4,
    en: { title: 'Automation and AI Business Workflow are not the same thing.', description: 'One removes repeated work. The other asks whether the whole process should work differently from the beginning.', body: ['Automation begins with a repeated task: something happens often enough that it should not need to pass through a person every time.', 'AI Business Workflow starts one step earlier. It asks where the work gets stuck, where information disappears, and which decisions should remain human.'], quote: 'The useful question is not “What can we automate?” but “Why does this need to happen this way at all?”' },
    th: { title: 'Automation กับ AI Business Workflow ไม่ใช่เรื่องเดียวกัน', description: 'อย่างหนึ่งช่วยยกงานซ้ำออกจากมือ อีกอย่างชวนถามว่างานทั้งกระบวนการควรทำแบบเดิมตั้งแต่แรกหรือเปล่า', body: ['Automation เริ่มจากงานที่เกิดซ้ำบ่อยพอ จนเราไม่ควรต้องใช้สมองหรือมือของคนเดิมทำมันทุกครั้ง', 'AI Business Workflow เริ่มก่อนหน้านั้นหนึ่งก้าว มันมองหาจุดที่งานติด ข้อมูลหาย และตัดสินใจว่าอะไรควรยังเป็นหน้าที่ของมนุษย์'], quote: 'คำถามที่น่าสนใจกว่า “อะไร automate ได้บ้าง” คือ “ทำไมงานนี้ต้องไหลแบบนี้ตั้งแต่แรก?”' },
  },
  {
    slug: 'can-non-coders-build-automation', topic: 'automation', date: '2026-08-11', updated: '2026-08-11', minutes: 3,
    en: { title: 'Can someone who does not code build their own automation?', description: 'Yes. The harder part is not the tool. It is being clear about the small thing you no longer want to carry yourself.', body: ['Most useful automations do not begin with a technical diagram. They begin with a small, honest frustration: “I keep forgetting this.”', 'Once the job is clear, AI can help explain the tools, one step at a time. The person still decides what deserves a system.'], quote: 'You do not need to become technical first. You need to notice what keeps taking your attention.' },
    th: { title: 'คนไม่เขียนโค้ดสร้าง Automation เองได้ไหม', description: 'ได้ และส่วนที่ยากกว่าเครื่องมือ คือการรู้ให้ชัดว่าเรื่องเล็ก ๆ อะไรที่เราไม่อยากแบกไว้เองอีกแล้ว', body: ['Automation ที่มีประโยชน์ส่วนใหญ่ไม่ได้เริ่มจากแผนภาพเทคนิค แต่มาจากความรำคาญเล็ก ๆ ที่ซื่อสัตย์ เช่น “ผมลืมเรื่องนี้อีกแล้ว”', 'เมื่อเห็นงานชัด AI ช่วยอธิบายเครื่องมือทีละขั้นได้ แต่คนยังเป็นคนตัดสินใจว่าสิ่งไหนควรมีระบบมารับช่วงต่อ'], quote: 'ไม่ต้องเก่งเทคก่อน แค่เริ่มสังเกตว่าอะไรที่กำลังดึงความสนใจของเราไปทุกวัน' },
  },
  {
    slug: 'why-i-dont-sell-ai-courses', topic: 'thinking', date: '2026-08-07', updated: '2026-08-07', minutes: 3,
    en: { title: 'Why I do not sell AI courses.', description: 'I do not think a borrowed set of answers is the same thing as learning how to think with AI.', body: ['I have nothing against learning. But I am not interested in giving everyone the same prompt, the same workflow, or the same confidence that it will fit their life.', 'The more useful habit is to learn how to ask, check, and redesign your own way of working.'], quote: 'AI becomes personal when the questions become personal.' },
    th: { title: 'ทำไมผมไม่ขายคอร์ส AI', description: 'ผมไม่คิดว่าการมีคำตอบสำเร็จรูปของคนอื่น เท่ากับการเรียนรู้ที่จะคิดร่วมกับ AI', body: ['ผมไม่ได้มีปัญหากับการเรียนรู้ แต่ไม่ได้อยากให้ทุกคนได้ prompt เดียวกัน workflow เดียวกัน และความมั่นใจแบบเดียวกันว่ามันจะใช้ได้กับชีวิตทุกคน', 'สิ่งที่มีประโยชน์กว่าคือการฝึกถาม ตรวจสอบ และออกแบบวิธีทำงานของตัวเองใหม่'], quote: 'AI จะเริ่มเป็นของเรา เมื่อคำถามเริ่มเป็นของเรา' },
  },
  {
    slug: 'good-websites-start-with-questions', topic: 'website', date: '2026-08-02', updated: '2026-08-02', minutes: 4,
    en: { title: 'Should a good website start with design or questions?', description: 'Before visual direction, there is a simpler question: what does someone need to understand when they arrive here?', body: ['A website can look finished and still leave people confused. The job is not to put everything a company knows onto one page.', 'It is to decide what matters to the person visiting, what builds trust, and what can wait until later.'], quote: 'Design has more room to work when the question is already clear.' },
    th: { title: 'Website ที่ดีควรเริ่มจาก Design หรือคำถาม', description: 'ก่อนเริ่มกำหนดภาพลักษณ์ มีคำถามที่เรียบง่ายกว่า: คนที่เข้ามาต้องเข้าใจอะไรจากที่นี่?', body: ['เว็บไซต์อาจดูเสร็จแล้ว แต่คนที่เข้ามายังงงได้ หน้าที่ของมันไม่ใช่เอาทุกอย่างที่บริษัทรู้มาใส่ในหน้าเดียว', 'แต่คือการเลือกว่าสิ่งไหนสำคัญสำหรับคนที่เข้ามา อะไรสร้างความน่าเชื่อถือ และอะไรควรรอไว้ก่อน'], quote: 'เมื่อคำถามชัด งานออกแบบก็มีพื้นที่ทำหน้าที่ของมันมากขึ้น' },
  },
  {
    slug: 'what-should-not-live-in-your-head', topic: 'automation', date: '2026-07-28', updated: '2026-07-28', minutes: 3,
    en: { title: 'What should not need to live in your head anymore?', description: 'A note about reminders, follow-ups, and the small decisions that quietly consume a working day.', body: ['Being responsible should not mean becoming the storage system for every detail around you.', 'A good system does not remove care. It protects attention for the decisions that actually need it.'], quote: 'Your brain is for judgment, not for remembering every loose end.' },
    th: { title: 'อะไรคือสิ่งที่เราไม่ควรต้องแบกไว้ในหัวอีกแล้ว', description: 'บันทึกสั้น ๆ ว่าด้วยเรื่องเตือน งานตาม และการตัดสินใจเล็ก ๆ ที่ค่อย ๆ กินพื้นที่ในวันทำงาน', body: ['การรับผิดชอบไม่ได้แปลว่าเราต้องเป็นที่เก็บรายละเอียดทุกอย่างรอบตัว', 'ระบบที่ดีไม่ได้เอาความใส่ใจออกไป แต่มันเก็บแรงและความสนใจไว้ให้การตัดสินใจที่ควรใช้มันจริง ๆ'], quote: 'สมองมีไว้ตัดสิน ไม่ใช่จำทุกปลายเชือกที่ยังไม่ได้ผูก' },
  },
  {
    slug: 'ai-can-help-think-not-think-for-you', topic: 'thinking', date: '2026-07-22', updated: '2026-07-22', minutes: 4,
    en: { title: 'AI can help you think. It should not think for you.', description: 'The difference is small in a sentence, but meaningful in the way a person stays responsible for their own life.', body: ['I use AI to put an unfinished thought on the table, find its weak spots, and ask a better question back.', 'That is different from asking it to make the decision and calling the answer mine.'], quote: 'The person remains the owner of the question — and the consequence.' },
    th: { title: 'AI ช่วยคิดได้ แต่ไม่ควรคิดแทน', description: 'ความต่างอาจเล็กในหนึ่งประโยค แต่สำคัญมากต่อการที่เรายังรับผิดชอบชีวิตและการตัดสินใจของตัวเอง', body: ['ผมใช้ AI เพื่อเอาความคิดที่ยังไม่เรียงมาวางบนโต๊ะ มองหาจุดอ่อน และให้มันถามคำถามที่ดีขึ้นกลับมา', 'สิ่งนี้ต่างจากการให้มันตัดสินใจ แล้วบอกว่าคำตอบนั้นเป็นของเรา'], quote: 'มนุษย์ยังเป็นเจ้าของคำถาม และเป็นคนรับผลของคำตอบ' },
  },
  {
    slug: 'i-did-not-start-as-a-developer', topic: 'aiWork', date: '2026-07-16', updated: '2026-07-16', minutes: 3,
    en: { title: 'I did not start as a developer.', description: 'I started with business problems, curiosity, and a growing willingness to ask AI for help without pretending I already knew the tools.', body: ['There was no clean career plan behind this. Just things I wanted to make, and problems I did not want to keep solving manually.', 'AI made the distance between an idea and a first version much shorter. It did not remove the need to decide whether the thing was worth building.'], quote: 'Curiosity was the first tool. AI came later.' },
    th: { title: 'ผมไม่ได้เริ่มต้นจากการเป็น Developer', description: 'ผมเริ่มจากปัญหาธุรกิจ ความอยากรู้ และการกล้าถาม AI โดยไม่ต้องแกล้งทำเป็นว่ารู้เครื่องมือทุกอย่างอยู่แล้ว', body: ['ไม่มีแผนอาชีพที่เรียบร้อยอยู่เบื้องหลัง มีแค่สิ่งที่อยากสร้าง และปัญหาที่ไม่อยากแก้ด้วยมือแบบเดิมอีกต่อไป', 'AI ทำให้ระยะห่างระหว่างไอเดียกับเวอร์ชันแรกสั้นลง แต่มันไม่ได้ช่วยตัดสินแทนว่าสิ่งนั้นควรถูกสร้างหรือไม่'], quote: 'ความอยากรู้คือเครื่องมือชิ้นแรก AI มาทีหลัง' },
  },
]

export const formatIdeaDate = (date, language) => new Intl.DateTimeFormat(language === 'th' ? 'th-TH' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(`${date}T12:00:00`))
