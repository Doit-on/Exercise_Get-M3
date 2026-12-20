/**
 * =========================================================================
 * units-data.js — M.3 Curriculum Question Bank (Unit 5 - Unit 8, 62 Items)
 * Part 1 Options: Pure English Definitions (No Thai Hints)
 * =========================================================================
 */

const UNITS_DATA = {
  unit5: {
    id: 'unit5',
    name: 'Unit 5: A Better Place',
    thaiName: 'บทที่ 5: A Better Place (สิ่งแวดล้อม และ Conditionals)',
    description: 'สำรวจประเด็นสิ่งแวดล้อม ชนเผ่า Evenki ในไซบีเรีย Green Audit และไวยากรณ์ Zero & First Conditional',
    sections: [
      {
        title: 'Part 1: Vocabulary Matching',
        description: 'Instructions: Match the vocabulary words in Column A with their correct definitions in Column B. (จับคู่คำศัพท์กับความหมายภาษาอังกฤษให้ถูกต้อง)',
        type: 'matching',
        options: [
          { code: 'A', label: 'To get rid of something you no longer want in a trash can' },
          { code: 'B', label: 'A nomadic tribe living in coldest Siberia' },
          { code: 'C', label: 'To stop a machine or electrical device from working' },
          { code: 'D', label: 'To cut a tree so that it falls to the ground' },
          { code: 'E', label: 'An official check of how environmentally friendly a place is' }
        ],
        questions: [
          { id: 'u5_p1_1', term: '1. cut down', answer: 'D', explanation: 'D. cut down: ตัดต้นไม้ให้ล้มลง (To cut a tree so that it falls to the ground)' },
          { id: 'u5_p1_2', term: '2. throw away', answer: 'A', explanation: 'A. throw away: ทิ้งขยะหรือสิ่งที่ไม่ต้องการแล้ว (To get rid of something you no longer want in a trash can)' },
          { id: 'u5_p1_3', term: '3. turn off', answer: 'C', explanation: 'C. turn off: ปิดเครื่องใช้ไฟฟ้าหรืออุปกรณ์ (To stop a machine or electrical device from working)' },
          { id: 'u5_p1_4', term: '4. Evenki', answer: 'B', explanation: 'B. Evenki: ชนเผ่าเร่ร่อนที่อาศัยอยู่ในพื้นที่หนาวจัดของไซบีเรีย (A nomadic tribe living in coldest Siberia)' },
          { id: 'u5_p1_5', term: '5. green audit', answer: 'E', explanation: 'E. green audit: การตรวจสอบหรือประเมินความเป็นมิตรต่อสิ่งแวดล้อม (An official check of how environmentally friendly a place is)' }
        ]
      },
      {
        title: 'Part 2: Multiple Choice (Video Comprehension & Grammar)',
        description: 'Instructions: Choose the best answer for each question. (เลือกคำตอบที่ถูกต้องที่สุดเพียงข้อเดียว)',
        type: 'multiple_choice',
        questions: [
          {
            id: 'u5_p2_1',
            prompt: '1. Where do the Evenki people live, and what is the temperature in winter?',
            choices: [
              'a) In Canada, between 0°C and -10°C',
              'b) In Siberia, between -20°C and -40°C',
              'c) In Alaska, between -5°C and -15°C',
              'd) In Norway, between -10°C and -20°C'
            ],
            answer: 'b) In Siberia, between -20°C and -40°C',
            explanation: 'ตอบ b: ในคลิป Vocabulary Video ระบุว่าชนเผ่า Evenki อาศัยอยู่ในไซบีเรีย (Siberia) ซึ่งมีอุณหภูมิในฤดูหนาวระหว่าง -20 ถึง -40 องศาเซลเซียส'
          },
          {
            id: 'u5_p2_2',
            prompt: '2. Why do the Evenki move from place to place?',
            choices: [
              'a) To sell their furniture in the city',
              'b) To find food for their families and reindeer',
              'c) To build modern houses with kitchens',
              'd) To go on a winter vacation'
            ],
            answer: 'b) To find food for their families and reindeer',
            explanation: 'ตอบ b: เหตุผลหลักที่ชาวเอเวนกีย้ายที่อยู่อาศัยคือ เพื่อหาอาหารให้แก่ครอบครัวและฝูงกวางเรนเดียร์ของพวกเขา'
          },
          {
            id: 'u5_p2_3',
            prompt: '3. In the Real World Speaking video, why does Rosie object to plastic straws?',
            choices: [
              'a) They are too expensive.',
              'b) They break easily.',
              'c) They are terrible for the environment.',
              'd) They are hard to find in shops.'
            ],
            answer: 'c) They are terrible for the environment.',
            explanation: "ตอบ c: ในคลิป Rosie ไม่ต้องการใช้หลอดพลาสติกเพราะหลอดพลาสติกส่งผลเสียอย่างมากต่อสิ่งแวดล้อม ('They're terrible for the environment!')"
          },
          {
            id: 'u5_p2_4',
            prompt: '4. What did Clare and Sarah find in their Cranbourne High School green audit?',
            choices: [
              'a) 90% of students separate waste.',
              'b) Only 43% of students separate waste.',
              'c) There are too many recycling bins in school.',
              'd) Everyone uses reusable bottles.'
            ],
            answer: 'b) Only 43% of students separate waste.',
            explanation: 'ตอบ b: ผลการสำรวจ Green Audit พบว่ามีนักเรียนเพียง 43% เท่านั้นที่แยกขยะในโรงเรียน'
          },
          {
            id: 'u5_p2_5',
            prompt: '5. Which sentence is a Zero Conditional?',
            choices: [
              'a) If it rains tomorrow, I will stay at home.',
              'b) If you heat water to 100°C, it boils.',
              'c) People will build 3D houses next year.',
              'd) What do you think about making our own decorations?'
            ],
            answer: 'b) If you heat water to 100°C, it boils.',
            explanation: 'ตอบ b: Zero Conditional ใช้กับความจริงตามธรรมชาติ โครงสร้างคือ If + Simple Present (V.1), Simple Present (V.1) (heat / boils)'
          },
          {
            id: 'u5_p2_6',
            prompt: "6. Complete the First Conditional sentence: 'If we __________ trees, we __________ clean air.'",
            choices: [
              "a) cut down / won't have",
              "b) cuts down / wouldn't have",
              "c) will cut down / don't have",
              "d) cutted down / don't have"
            ],
            answer: "a) cut down / won't have",
            explanation: "ตอบ a: โครงสร้าง First Conditional ส่วนประโยค If ใช้ Simple Present (cut down) และประโยคหลักใช้ will/won't + V.1 (won't have)"
          }
        ]
      },
      {
        title: 'Part 3: Complete the Dialogue',
        description: 'Instructions: Fill in the blanks using the appropriate phrases from the box. (เลือกวลีจากกล่องข้อความเติมลงในบทสนทนาให้ถูกต้อง)',
        type: 'fill_select',
        wordBank: ['Good point', 'What do you think about', "Why don't we", 'Do you think'],
        questions: [
          {
            id: 'u5_p3_1',
            text: 'A: (1) [___] making our own poster for the green audit?',
            blanks: [{ id: 'u5_p3_1_a', answer: 'What do you think about', label: 'ช่องที่ 1 (เสนอไอเดีย)' }],
            explanation: 'What do you think about: ใช้ในการถามความเห็นหรือเสนอไอเดีย ตามด้วยกริยาเติม -ing (making)'
          },
          {
            id: 'u5_p3_2',
            text: "B: Yeah! It'll be fun, but we only have two days.\nA: (2) [___]. We might not have enough time.",
            blanks: [{ id: 'u5_p3_2_a', answer: 'Good point', label: 'ช่องที่ 2 (เห็นพ้อง)' }],
            explanation: "Good point: สำนวนแสดงการเห็นพ้องว่า 'เป็นข้อคิด/จุดที่ดี' เมื่อเพื่อนทักเรื่องข้อจำกัดด้านเวลา"
          },
          {
            id: 'u5_p3_3',
            text: 'A: (3) [___] we can buy some paper at the store?',
            blanks: [{ id: 'u5_p3_3_a', answer: 'Do you think', label: 'ช่องที่ 3 (ถามความเป็นไปได้)' }],
            explanation: "Do you think: ใช้ถามความเห็นเพื่อนเกี่ยวกับความเป็นไปได้ ('Do you think we can buy...?')"
          },
          {
            id: 'u5_p3_4',
            text: 'B: (4) [___] go and check right now?',
            blanks: [{ id: 'u5_p3_4_a', answer: "Why don't we", label: 'ช่องที่ 4 (ชักชวน)' }],
            explanation: "Why don't we: สำนวนชวนทำบางอย่างร่วมกัน ตามด้วยกริยาช่อง 1 ไม่เปลี่ยนรูป (go)"
          }
        ]
      }
    ]
  },

  unit6: {
    id: 'unit6',
    name: 'Unit 6: Experience',
    thaiName: 'บทที่ 6: Experience (ประสบการณ์ชีวิต และ Present Perfect)',
    description: 'เรื่องราวการผจญภัย ประสบการณ์แปลกใหม่ และการใช้ Present Perfect กับ ever/never',
    sections: [
      {
        title: 'Part 1: Vocabulary Matching',
        description: 'Instructions: Match the verbs in Column A with the correct words/phrases in Column B. (จับคู่คำกริยากับกลุ่มคำภาษาอังกฤษให้ถูกต้อง)',
        type: 'matching',
        options: [
          { code: 'A', label: 'a bungee jump' },
          { code: 'B', label: 'Korean food' },
          { code: 'C', label: 'a camel' },
          { code: 'D', label: 'in a play' },
          { code: 'E', label: 'another continent' }
        ],
        questions: [
          { id: 'u6_p1_1', term: '1. act', answer: 'D', explanation: 'D. in a play: act in a play แปลว่า แสดงละครเวที' },
          { id: 'u6_p1_2', term: '2. ride', answer: 'C', explanation: 'C. a camel: ride a camel แปลว่า ขี่อูฐ' },
          { id: 'u6_p1_3', term: '3. do', answer: 'A', explanation: 'A. a bungee jump: do a bungee jump แปลว่า กระโดดบันจี้จัมพ์' },
          { id: 'u6_p1_4', term: '4. try', answer: 'B', explanation: 'B. Korean food: try Korean food แปลว่า ลองรับประทานอาหารเกาหลี' },
          { id: 'u6_p1_5', term: '5. travel to', answer: 'E', explanation: 'E. another continent: travel to another continent แปลว่า เดินทางไปต่างทวีป' }
        ]
      },
      {
        title: 'Part 2: Multiple Choice (Video Comprehension & Grammar)',
        description: 'Instructions: Choose the best answer for each question. (เลือกคำตอบที่ถูกต้องที่สุดเพียงข้อเดียว)',
        type: 'multiple_choice',
        questions: [
          {
            id: 'u6_p2_1',
            prompt: '1. In the Vocabulary video, what amazing experience has Chloe ACTUALLY done?',
            choices: ['a) Baked a wedding cake', 'b) Slept under the Northern Lights', 'c) Done a skydive', 'd) Ridden a camel'],
            answer: 'c) Done a skydive',
            explanation: "ตอบ c: Chloe หลอกเรื่องทำเค้กและนอนดูแสงเหนือ แต่เรื่องจริงคือเธอเคยกระโดดร่มดิ่งพสุธา ('I've done a skydive!')"
          },
          {
            id: 'u6_p2_2',
            prompt: '2. What amazing experience has John done in the video?',
            choices: ['a) Been in a famous TV show', 'b) Travelled to China', 'c) Ridden a camel', 'd) Sung in a musical'],
            answer: 'c) Ridden a camel',
            explanation: "ตอบ c: John ไม่เคยออกทีวีและไม่เคยไปจีน แต่เขาเคยขี่อูฐจริง ('I have ridden a camel!')"
          },
          {
            id: 'u6_p2_3',
            prompt: '3. In the Real World Speaking video, why does Flynn accept Diego for the backstage crew?',
            choices: [
              'a) Diego has experience acting in a musical.',
              'b) Diego can use a mixing desk and knows about sound.',
              "c) Diego's brother is a famous singer.",
              'd) Diego is a professional lighting engineer.'
            ],
            answer: 'b) Diego can use a mixing desk and knows about sound.',
            explanation: "ตอบ b: Diego มีความรู้เรื่องเสียงเพราะพี่ชายเป็น DJ และเขาสามารถใช้มิกเซอร์ควบคุมเสียงได้ ('I can use a mixing desk')"
          },
          {
            id: 'u6_p2_4',
            prompt: '4. In the Project video, what meme does James suggest for Jack?',
            choices: ['a) To eat sushi for lunch', 'b) To travel to another continent', 'c) To make a video blog', 'd) To sleep under the stars'],
            answer: 'b) To travel to another continent',
            explanation: "ตอบ b: James เสนอมุกให้ Jack ไปเที่ยวต่างทวีป เพราะ Jack ไม่เคยเดินทางไปต่างประเทศเลย ('travel to another continent')"
          },
          {
            id: 'u6_p2_5',
            prompt: '5. Which sentence uses the Present Perfect Tense correctly?',
            choices: [
              'a) I have ever ridden a camel last year.',
              'b) Have you ever jumped out of an aeroplane?',
              'c) She has never ate Korean food.',
              'd) They has done a bungee jump before.'
            ],
            answer: 'b) Have you ever jumped out of an aeroplane?',
            explanation: 'ตอบ b: โครงสร้างคำถาม Present Perfect คือ Have/Has + Subject + ever + V.3? ข้ออื่นผิดไวยากรณ์ (a ห้ามระบุเวลาอดีต, c ต้องใช้ eaten, d They ใช้ have)'
          },
          {
            id: 'u6_p2_6',
            prompt: "6. Complete the sentence: 'Jack __________ travelled abroad to another country.'",
            choices: ['a) have never', 'b) has never', 'c) is never', "d) don't"],
            answer: 'b) has never',
            explanation: 'ตอบ b: ประธาน Jack เป็นเอกพจน์ ต้องใช้กริยาอนุเคราะห์ has ตามด้วย never และกริยาช่อง 3 (travelled)'
          }
        ]
      },
      {
        title: 'Part 3: Grammar & Dialogue Completion',
        description: 'Instructions: Complete the dialogue using the Present Perfect form of the verbs in parentheses. (เลือกรูป Present Perfect เติมลงในช่องว่าง)',
        type: 'fill_select',
        wordBank: ['Have you ever done', 'have used', 'Have you ever travelled', 'have never been'],
        questions: [
          {
            id: 'u6_p3_1',
            text: 'Flynn: Hi Diego! (1) [___] this type of work before? (you / ever / do)',
            blanks: [{ id: 'u6_p3_1_a', answer: 'Have you ever done', label: 'ช่องที่ 1 (คำถามประสบการณ์)' }],
            explanation: 'Have you ever done: ประโยคคำถาม Present Perfect ถามถึงประสบการณ์ ใช้ Have + you + ever + V.3 (done)'
          },
          {
            id: 'u6_p3_2',
            text: 'Flynn: Cool! Can you use a mixing desk?\nDiego: Yes, I (2) [___] a mixing desk many times. (use)',
            blanks: [{ id: 'u6_p3_2_a', answer: 'have used', label: 'ช่องที่ 2 (บอกเล่าประสบการณ์)' }],
            explanation: 'have used: ประโยคบอกเล่าแสดงประสบการณ์ ประธาน I ใช้กริยา have + กริยาช่อง 3 (used)'
          },
          {
            id: 'u6_p3_3',
            text: 'Flynn: Great! (3) [___] to another continent? (you / ever / travel)',
            blanks: [{ id: 'u6_p3_3_a', answer: 'Have you ever travelled', label: 'ช่องที่ 3 (ถามการเดินทาง)' }],
            explanation: 'Have you ever travelled: ถามประสบการณ์การเดินทาง โครงสร้าง Have + you + ever + V.3 (travelled)'
          },
          {
            id: 'u6_p3_4',
            text: 'Diego: No, I (4) [___] abroad. I hope I can go next year! (never / be)',
            blanks: [{ id: 'u6_p3_4_a', answer: 'have never been', label: 'ช่องที่ 4 (ปฏิเสธประสบการณ์)' }],
            explanation: 'have never been: ปฏิเสธประสบการณ์ (ไม่เคยไปต่างประเทศ) ประธาน I ใช้ have + never + V.3 (been)'
          }
        ]
      }
    ]
  },

  unit7: {
    id: 'unit7',
    name: 'Unit 7: My Stuff',
    thaiName: 'บทที่ 7: My Stuff (สิ่งของ วัสดุ และ For / Since)',
    description: 'สำรวจคุณสมบัติของสิ่งของ วัสดุ และการใช้ Present Perfect ร่วมกับ for และ since',
    sections: [
      {
        title: 'Part 1: Materials & Adjectives Matching',
        description: 'Instructions: Match the vocabulary words in Column A with their descriptions in Column B. (จับคู่วัสดุ/คำคุณศัพท์กับคำอธิบายภาษาอังกฤษ)',
        type: 'matching',
        options: [
          { code: 'A', label: 'Having a design or decoration on the surface (not plain)' },
          { code: 'B', label: 'A warm material made from the hair of sheep' },
          { code: 'C', label: 'Extremely small in size' },
          { code: 'D', label: 'Worth a lot of money' },
          { code: 'E', label: 'Having or showing good imagination and original ideas' }
        ],
        questions: [
          { id: 'u7_p1_1', term: '1. wool', answer: 'B', explanation: 'B. wool: วัสดุทำจากขนของแกะ ใช้ทำเสื้อไหมพรม (A warm material made from the hair of sheep)' },
          { id: 'u7_p1_2', term: '2. patterned', answer: 'A', explanation: 'A. patterned: ที่มีลวดลาย ตกแต่งบนพื้นผิว (Having a design or decoration on the surface)' },
          { id: 'u7_p1_3', term: '3. valuable', answer: 'D', explanation: 'D. valuable: มีมูลค่าหรือราคาแพงมาก (Worth a lot of money)' },
          { id: 'u7_p1_4', term: '4. tiny', answer: 'C', explanation: 'C. tiny: มีขนาดเล็กจิ๋วมากๆ (Extremely small in size)' },
          { id: 'u7_p1_5', term: '5. creative', answer: 'E', explanation: 'E. creative: มีความคิดสร้างสรรค์ (Having or showing good imagination and original ideas)' }
        ]
      },
      {
        title: 'Part 2: Multiple Choice (Video Comprehension & Grammar)',
        description: 'Instructions: Choose the best answer for each question. (เลือกคำตอบที่ถูกต้องที่สุดเพียงข้อเดียว)',
        type: 'multiple_choice',
        questions: [
          {
            id: 'u7_p2_1',
            prompt: "1. In the 'Birthday unboxing' video, what gift did Millie receive from her brother Sam?",
            choices: ['a) A pair of yellow cotton socks', 'b) A wool jumper', 'c) A toy plastic snake', 'd) A gold elephant'],
            answer: 'c) A toy plastic snake',
            explanation: 'ตอบ c: น้องชายของ Millie (Sam) ส่งของขวัญใส่งูของเล่นพลาสติก เพราะรู้ว่าพี่สาวเกลียดงู'
          },
          {
            id: 'u7_p2_2',
            prompt: "2. What was written on the note from Millie's best friend, Shona?",
            choices: [
              "a) 'Happy birthday to my favorite sister!'",
              "b) 'Just like an elephant, I never forget anything, especially not your birthday.'",
              "c) 'I hope you like this new jumper!'",
              "d) 'Sorry for giving you a plastic toy!'"
            ],
            answer: "b) 'Just like an elephant, I never forget anything, especially not your birthday.'",
            explanation: 'ตอบ b: Shona มอบช้างทองคำพร้อมการ์ดอวยพรเปรียบเทียบความจำของช้างที่ไม่เคยลืมวันเกิดเพื่อน'
          },
          {
            id: 'u7_p2_3',
            prompt: '3. In the Real World Speaking video, how did Louis describe his lost phone?',
            choices: [
              'a) Black, made of metal, with a plain cover',
              'b) White iPhone, with a plastic patterned cover',
              'c) Yellow, made of glass, medium-sized',
              'd) Blue Android phone, without any cover'
            ],
            answer: 'b) White iPhone, with a plastic patterned cover',
            explanation: 'ตอบ b: ในคลิป Louis บอกว่าโทรศัพท์ที่หายคือ iPhone สีขาว ใส่เคสพลาสติกมีลวดลาย'
          },
          {
            id: 'u7_p2_4',
            prompt: "4. Why did James include a kiwi in his 'Me Box'?",
            choices: [
              "a) Because it's his favorite fruit.",
              'b) Because he has had it since he was a baby.',
              'c) Because it represents something he hates.',
              "d) Because it's the most expensive thing he owns."
            ],
            answer: 'c) Because it represents something he hates.',
            explanation: 'ตอบ c: James นำผลกีวี่มาใส่ใน Me Box เพื่อแสดงถึงสิ่งของที่เขาเกลียดและไม่ชอบกิน'
          },
          {
            id: 'u7_p2_5',
            prompt: "5. Which sentence uses 'for' or 'since' CORRECTLY?",
            choices: [
              'a) I have lived in Bangkok since three years.',
              'b) She has had these swimming goggles for 2022.',
              'c) James has owned his phone for about two years.',
              'd) We have been friends for I was a child.'
            ],
            answer: 'c) James has owned his phone for about two years.',
            explanation: 'ตอบ c: for ใช้คู่กับช่วงเวลา (duration) เช่น for about two years ส่วน since ต้องใช้กับจุดเริ่มต้นเวลา'
          },
          {
            id: 'u7_p2_6',
            prompt: '6. Which sentence is in the Present Perfect Tense?',
            choices: [
              'a) Louis left his phone on the table in the café.',
              'b) My dad read this book to me when I was four.',
              "c) I've had this sock since I was a baby.",
              'd) Shona bought a gold elephant yesterday.'
            ],
            answer: "c) I've had this sock since I was a baby.",
            explanation: "ตอบ c: โครงสร้าง Present Perfect คือ Subject + have/has + V.3 (I've had...) ส่วนข้ออื่นใช้กริยาช่อง 2 ซึ่งเป็น Simple Past"
          }
        ]
      },
      {
        title: 'Part 3: Complete with FOR or SINCE',
        description: "Instructions: Complete the sentences using 'for' or 'since'. (เลือก 'for' หรือ 'since' เติมลงในช่องว่าง)",
        type: 'fill_select',
        wordBank: ['for', 'since'],
        questions: [
          { id: 'u7_p3_1', text: '1. I have been at this school [___] 2021.', blanks: [{ id: 'u7_p3_1_a', answer: 'since', label: 'ข้อ 1 (2021)' }], explanation: 'since: 2021 เป็นจุดเริ่มต้นของปี ค.ศ. จึงใช้ since' },
          { id: 'u7_p3_2', text: '2. James has had his swimming goggles [___] about a year.', blanks: [{ id: 'u7_p3_2_a', answer: 'for', label: 'ข้อ 2 (about a year)' }], explanation: 'for: about a year เป็นช่วงระยะเวลา 1 ปี จึงใช้ for' },
          { id: 'u7_p3_3', text: '3. Millie and Shona have been best friends [___] a long time.', blanks: [{ id: 'u7_p3_3_a', answer: 'for', label: 'ข้อ 3 (a long time)' }], explanation: 'for: a long time เป็นสำนวนบอกช่วงเวลายาวนาน จึงใช้ for' },
          { id: 'u7_p3_4', text: "4. I haven't eaten anything [___] 8 o'clock this morning.", blanks: [{ id: 'u7_p3_4_a', answer: 'since', label: "ข้อ 4 (8 o'clock)" }], explanation: "since: 8 o'clock this morning เป็นจุดเริ่มต้นเวลาของเช้าวันนี้ จึงใช้ since" },
          { id: 'u7_p3_5', text: '5. He has kept that baby sock [___] he was born.', blanks: [{ id: 'u7_p3_5_a', answer: 'since', label: 'ข้อ 5 (he was born)' }], explanation: 'since: he was born เป็นประโยคบอกจุดเริ่มต้นเวลาในอดีต (ตั้งแต่เขาเกิด) จึงใช้ since' }
        ]
      }
    ]
  },

  unit8: {
    id: 'unit8',
    name: 'Unit 8: Responsibility',
    thaiName: 'บทที่ 8: Responsibility (หน้าที่ งานบ้าน และ Modals)',
    description: 'เรื่องงานบ้าน หน้าที่ความรับผิดชอบ และการใช้ have to, will, going to และคำคุณศัพท์ -ed/-ing',
    sections: [
      {
        title: 'Part 1: Vocabulary & Chores Matching',
        description: 'Instructions: Match the verbs in Column A with the phrase in Column B. (จับคู่คำกริยากับวลีงานบ้านภาษาอังกฤษ)',
        type: 'matching',
        options: [
          { code: 'A', label: 'out the trash' },
          { code: 'B', label: 'the plants' },
          { code: 'C', label: 'my bed' },
          { code: 'D', label: 'the living room floor' },
          { code: 'E', label: 'the dishes' }
        ],
        questions: [
          { id: 'u8_p1_1', term: '1. sweep', answer: 'D', explanation: 'D. the living room floor: sweep the living room floor = กวาดพื้นห้องนั่งเล่น' },
          { id: 'u8_p1_2', term: '2. make', answer: 'C', explanation: 'C. my bed: make my bed = จัด/เก็บที่นอน' },
          { id: 'u8_p1_3', term: '3. do', answer: 'E', explanation: 'E. the dishes: do the dishes = ล้างจาน' },
          { id: 'u8_p1_4', term: '4. take', answer: 'A', explanation: 'A. out the trash: take out the trash = นำขยะไปทิ้ง' },
          { id: 'u8_p1_5', term: '5. water', answer: 'B', explanation: 'B. the plants: water the plants = รดน้ำต้นไม้' }
        ]
      },
      {
        title: 'Part 2: Multiple Choice (Video Comprehension & Grammar)',
        description: 'Instructions: Choose the best answer for each question. (เลือกคำตอบที่ถูกต้องที่สุดเพียงข้อเดียว)',
        type: 'multiple_choice',
        questions: [
          {
            id: 'u8_p2_1',
            prompt: "1. In the Vocabulary video, what chores did John's father ask him to do?",
            choices: [
              'a) Wash the car, cut the grass, and feed the dog',
              'b) Sweep the floor, clean the kitchen, and tidy his bedroom',
              'c) Do the laundry, cook dinner, and water the plants',
              'd) Clean the bathroom, set the table, and do the dusting'
            ],
            answer: 'b) Sweep the floor, clean the kitchen, and tidy his bedroom',
            explanation: 'ตอบ b: ในคลิป Vocabulary Video คุณพ่อของ John ให้รายการงานบ้านมา 3 อย่าง ได้แก่ กวาดพื้น ทำความสะอาดครัว และจัดห้องนอน'
          },
          {
            id: 'u8_p2_2',
            prompt: "2. Why couldn't John use the 'Cleaner Upper 3000' to clean his bedroom?",
            choices: [
              'a) It was too expensive to buy.',
              'b) His friend refused to lend it to him.',
              'c) It was not a real product.',
              'd) It broke as soon as he turned it on.'
            ],
            answer: 'c) It was not a real product.',
            explanation: "ตอบ c: John บอกว่า Cleaner Upper 3000 ทำได้ทุกอย่าง แต่ปัญหาคือมันไม่มีอยู่จริง ('it isn't real')"
          },
          {
            id: 'u8_p2_3',
            prompt: '3. In the Real World Speaking video, why did Jen ask Rob for help?',
            choices: [
              'a) She failed her English exam.',
              'b) She missed math lessons because she was sick.',
              'c) She lost her math textbook at school.',
              'd) She needed someone to clean the classroom.'
            ],
            answer: 'b) She missed math lessons because she was sick.',
            explanation: 'ตอบ b: ในคลิป Jen ขาดเรียนไป 1 สัปดาห์เพราะป่วย จึงต้องตามบทเรียนวิชาคณิตศาสตร์เรื่องพีชคณิต'
          },
          {
            id: 'u8_p2_4',
            prompt: '4. In the Project video, what activity did Sarah and Jack propose for their last English class?',
            choices: ['a) A school talent show', 'b) A treasure hunt game', 'c) A sports competition', 'd) A movie watching party'],
            answer: 'b) A treasure hunt game',
            explanation: "ตอบ b: Sarah และ Jack นำเสนอโปสเตอร์จัดกิจกรรม 'Treasure Hunt' (เกมล่าขุมทรัพย์) สำหรับคาบเรียนภาษาอังกฤษคาบสุดท้าย"
          },
          {
            id: 'u8_p2_5',
            prompt: "5. Which sentence expresses 'lack of obligation' (ไม่จำเป็นต้องทำ)?",
            choices: [
              "a) You mustn't talk during the test.",
              'b) Students have to wear a school uniform.',
              "c) You don't have to carry heavy textbooks on Fridays.",
              'd) You must clean your room right now!'
            ],
            answer: "c) You don't have to carry heavy textbooks on Fridays.",
            explanation: "ตอบ c: don't have to ใช้แสดงการไม่มีความจำเป็นต้องทำ ขณะที่ mustn't คือห้ามทำ และ have to/must คือจำเป็นต้องทำ"
          },
          {
            id: 'u8_p2_6',
            prompt: "6. Choose the correct adjective: 'The treasure hunt was very __________. All students felt __________.'",
            choices: ['a) exciting / excited', 'b) excited / exciting', 'c) excite / excitingly', 'd) exciting / exciting'],
            answer: 'a) exciting / excited',
            explanation: 'ตอบ a: สิ่งของ/กิจกรรม (The treasure hunt) น่าตื่นเต้นใช้ -ing (exciting) ส่วนความรู้สึกของคน (All students) ใช้ -ed (excited)'
          }
        ]
      },
      {
        title: 'Part 3: Complete the Sentences & Dialogue',
        description: "Instructions: Fill in the blanks with the correct form of 'have to / don't have to', 'will / going to', or the correct -ed/-ing adjective.",
        type: 'fill_select',
        wordBank: ['has to clean', "don't have to get up", 'will help', 'are going to visit', 'interesting'],
        questions: [
          {
            id: 'u8_p3_1',
            text: '1. (Obligation) Every student [___] their desk before leaving the classroom. (clean)',
            blanks: [{ id: 'u8_p3_1_a', answer: 'has to clean', label: 'ข้อ 1 (Obligation)' }],
            explanation: 'has to clean: แสดงข้อบังคับหรือความจำเป็นตามกฎของโรงเรียน ประธาน Every student เป็นเอกพจน์'
          },
          {
            id: 'u8_p3_2',
            text: "2. (Lack of obligation) It's Sunday tomorrow, so I [___] early. (not / get up)",
            blanks: [{ id: 'u8_p3_2_a', answer: "don't have to get up", label: 'ข้อ 2 (Lack of obligation)' }],
            explanation: "don't have to get up: แสดงการไม่มีความจำเป็นต้องทำ เนื่องจากเป็นวันอาทิตย์วันหยุด"
          },
          {
            id: 'u8_p3_3',
            text: "3. A: The math homework is really difficult!\nB: Don't worry! I [___] you with it. [Spontaneous offer] (help)",
            blanks: [{ id: 'u8_p3_3_a', answer: 'will help', label: 'ข้อ 3 (Spontaneous offer)' }],
            explanation: 'will help: เป็นการตัดสินใจเสนอความช่วยเหลือทันทีในขณะที่พูด (Spontaneous offer) จึงใช้ will + V.1'
          },
          {
            id: 'u8_p3_4',
            text: '4. We have already bought our tickets. We [___] the museum this Saturday. [Planned future] (visit)',
            blanks: [{ id: 'u8_p3_4_a', answer: 'are going to visit', label: 'ข้อ 4 (Planned future)' }],
            explanation: 'are going to visit: เป็นแผนการที่วางไว้ล่วงหน้าแล้ว (ซื้อตั๋วเรียบร้อยแล้ว) จึงใช้ be going to + V.1'
          },
          {
            id: 'u8_p3_5',
            text: '5. I watched a very [___] documentary about robot vacuums yesterday. (interest)',
            blanks: [{ id: 'u8_p3_5_a', answer: 'interesting', label: 'ข้อ 5 (Adjective)' }],
            explanation: 'interesting: ขยายคำนาม documentary (สารคดี) ซึ่งเป็นสิ่งของ/สื่อที่น่าสนใจ จึงใช้รูป -ing'
          }
        ]
      }
    ]
  }
};
