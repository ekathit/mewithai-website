// Public-safe, employee-specific projection. Audit details stay outside this module.
export const toolStatusLabels = {
  "installed": {
    "th": "ติดตั้งแล้ว",
    "en": "Installed"
  },
  "assigned": {
    "th": "กำหนดให้ใช้งาน",
    "en": "Assigned"
  },
  "runtimeVerified": {
    "th": "Activated",
    "en": "Activated"
  },
  "unavailable": {
    "th": "ยังไม่พร้อมใช้งาน",
    "en": "Unavailable"
  }
};

export const teamToolsPublic = {
  "rapee": {
    "employeeId": "rapee",
    "tools": [
      {
        "name": "Grill-me",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวคำถามเพื่อกำหนดขอบเขตและทบทวนความต้องการ",
          "en": "Structured questions for scope and requirements review."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Find Skills",
        "category": "Skill",
        "publicDescription": {
          "th": "ค้นหาข้อมูลสกิลตามคำค้นที่อนุมัติ โดยไม่ติดตั้งอัตโนมัติ",
          "en": "Find skill metadata for approved public keywords; no automatic installation."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Founder Skill",
        "category": "Skill",
        "publicDescription": {
          "th": "วางเป้าหมายธุรกิจ จัดลำดับความสำคัญ และประสานการทำงานของทีม",
          "en": "Define business goals, prioritize work and coordinate the team."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "kai": {
    "employeeId": "kai",
    "tools": [
      {
        "name": "Ponytail",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางเขียนโค้ดให้เรียบง่าย แก้เฉพาะจุด และลดความซับซ้อนที่ไม่จำเป็น",
          "en": "Keep code simple, make focused changes and avoid unnecessary complexity."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "DOCX & XLSX Skills",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางเตรียมเอกสารและตารางฉบับร่างภายใน",
          "en": "Guidance for internal document and spreadsheet drafts."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Matt Pocock Skills",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางวิเคราะห์บั๊ก วางการทดสอบ และตรวจโค้ด",
          "en": "Text guidance for debugging, test design and code review."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "UX UI Pro Max",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางระบบออกแบบ การใช้งาน และการเข้าถึง",
          "en": "Design-system, usability and accessibility guidance."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "rei": {
    "employeeId": "rei",
    "tools": [
      {
        "name": "DOCX & XLSX Skills",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางเตรียมเอกสารและตารางฉบับร่างภายใน",
          "en": "Guidance for internal document and spreadsheet drafts."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Matt Pocock Skills",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางวิเคราะห์บั๊ก วางการทดสอบ และตรวจโค้ด",
          "en": "Text guidance for debugging, test design and code review."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "UX UI Pro Max",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางระบบออกแบบ การใช้งาน และการเข้าถึง",
          "en": "Design-system, usability and accessibility guidance."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "yuna": {
    "employeeId": "yuna",
    "tools": [
      {
        "name": "UX UI Pro Max",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางระบบออกแบบ การใช้งาน และการเข้าถึง",
          "en": "Design-system, usability and accessibility guidance."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Taste",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางวิจารณ์และปรับคุณภาพภาพรวมของหน้าจอ",
          "en": "Visual critique and interface quality guidance."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Shot Director",
        "category": "Skill",
        "publicDescription": {
          "th": "วางช็อตและมุมกล้องสำหรับงานวิดีโอ",
          "en": "Shot and camera planning for videos."
        },
        "publicStatus": "runtimeVerified"
      },
      {
        "name": "Still to Film",
        "category": "Skill",
        "publicDescription": {
          "th": "วางแผนเปลี่ยนภาพนิ่งเป็นลำดับช็อตในรูปแบบข้อความ",
          "en": "Text planning for turning still images into shot sequences."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "sirichok": {
    "employeeId": "sirichok",
    "tools": [
      {
        "name": "Business Feasibility",
        "category": "Tool",
        "publicDescription": {
          "th": "วิเคราะห์ต้นทุน ความเป็นไปได้ และจุดคุ้มทุนจากข้อมูลที่ให้",
          "en": "Feasibility, cost and break-even analysis using supplied figures."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Exa",
        "category": "Tool",
        "publicDescription": {
          "th": "ค้นคว้าข้อมูลและแหล่งอ้างอิงจากเว็บ",
          "en": "Web research and source discovery."
        },
        "publicStatus": "runtimeVerified"
      }
    ]
  },
  "tao": {
    "employeeId": "tao",
    "tools": [
      {
        "name": "Exa",
        "category": "Tool",
        "publicDescription": {
          "th": "ค้นคว้าข้อมูลและแหล่งอ้างอิงจากเว็บ",
          "en": "Web research and source discovery."
        },
        "publicStatus": "runtimeVerified"
      },
      {
        "name": "Source Verification",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางตรวจแหล่งที่มา วันที่ และน้ำหนักของหลักฐาน",
          "en": "Guidance for source provenance, dates and evidence strength."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "fon": {
    "employeeId": "fon",
    "tools": [
      {
        "name": "Shot Director",
        "category": "Skill",
        "publicDescription": {
          "th": "วางช็อตและมุมกล้องสำหรับงานวิดีโอ",
          "en": "Shot and camera planning for videos."
        },
        "publicStatus": "runtimeVerified"
      },
      {
        "name": "Still to Film",
        "category": "Skill",
        "publicDescription": {
          "th": "วางแผนเปลี่ยนภาพนิ่งเป็นลำดับช็อตในรูปแบบข้อความ",
          "en": "Text planning for turning still images into shot sequences."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "FFmpeg & FFprobe",
        "category": "Tool",
        "publicDescription": {
          "th": "เตรียมพรีวิววิดีโอและตรวจสอบไฟล์สื่อ",
          "en": "Prepare video previews and inspect media files."
        },
        "publicStatus": "runtimeVerified"
      },
      {
        "name": "OpenArt",
        "category": "Plugin",
        "publicDescription": {
          "th": "ปลั๊กอินสร้างภาพและวิดีโอสำหรับคอนเทนต์และสื่อแบรนด์",
          "en": "Image and video creation plugin for content and brand media."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "wilai": {
    "employeeId": "wilai",
    "tools": [
      {
        "name": "Mailbutler",
        "category": "Skill",
        "publicDescription": {
          "th": "ช่วยคัดแยกอีเมลจากข้อมูลที่อนุญาตในงาน โดยอ่านอย่างเดียว",
          "en": "Read-only email triage from task-authorized snapshots."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Customer Follow-up Draft",
        "category": "Skill",
        "publicDescription": {
          "th": "ร่างข้อความติดตามจากข้อเท็จจริงที่ให้ เพื่อรอตรวจทาน",
          "en": "Draft follow-ups from supplied facts for review."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "sasin": {
    "employeeId": "sasin",
    "tools": [
      {
        "name": "Grill-me",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวคำถามเพื่อกำหนดขอบเขตและทบทวนความต้องการ",
          "en": "Structured questions for scope and requirements review."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Matt Pocock Skills",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางวิเคราะห์บั๊ก วางการทดสอบ และตรวจโค้ด",
          "en": "Text guidance for debugging, test design and code review."
        },
        "publicStatus": "assigned"
      },
      {
        "name": "Pre-mortem Analysis",
        "category": "Skill",
        "publicDescription": {
          "th": "ทบทวนเหตุที่งานอาจล้มเหลวและแนวทางตรวจสมมติฐาน",
          "en": "Review plausible failure modes and validation steps."
        },
        "publicStatus": "assigned"
      }
    ]
  },
  "roza": {
    "employeeId": "roza",
    "tools": [
      {
        "name": "Screenwriting Dialogue",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางเขียนบทสนทนาสำหรับบทภาพยนตร์",
          "en": "Dialogue writing guidance for screenplays."
        },
        "publicStatus": "runtimeVerified"
      },
      {
        "name": "Story Structure",
        "category": "Skill",
        "publicDescription": {
          "th": "แนวทางวางเหตุและผล จังหวะเรื่อง และโครงสร้างบท",
          "en": "Text guidance for causal beats and screenplay structure."
        },
        "publicStatus": "assigned"
      }
    ]
  }
};
