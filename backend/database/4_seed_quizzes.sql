-- Demo data: 3 quizzes for "admin" and 3 quizzes for "user".
-- Run after 2_seed_users.sql and 3_seed_countries.sql (it uses their ids).
-- Each question follows the format used by the API:
--   index, type, prompt, choices (A, B, C, D), correct_choice_id
USE awp_assessment;

-- admin · Europe · completed · 4/5 correct (80%)
INSERT INTO quiz_attempts
  (id, user_id, quiz_type, status, score, current_question_index, total_questions,
   continents, focus_undiscovered, questions, answers, last_answered_at, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000101',
  '00000000-0000-4000-8000-000000000001',
  'flag_choice', 'completed', 80, 5, 5,
  '["Europe"]', FALSE,
'[
  {
    "index": 0,
    "type": "flag_choice",
    "prompt": { "country_id": "25e71884-2002-4af3-9402-1b6084bbc5bf", "flag_url": "https://flags.restcountries.com/v5/svg/fr.svg" },
    "choices": {
      "A": { "country_id": "1b817a80-763d-49a1-9e91-784cfef6f710", "country_name": "Belgium", "flag_url": "https://flags.restcountries.com/v5/svg/be.svg" },
      "B": { "country_id": "25e71884-2002-4af3-9402-1b6084bbc5bf", "country_name": "France", "flag_url": "https://flags.restcountries.com/v5/svg/fr.svg" },
      "C": { "country_id": "0802b196-14e0-4c49-884c-2f9bf701776b", "country_name": "Netherlands", "flag_url": "https://flags.restcountries.com/v5/svg/nl.svg" },
      "D": { "country_id": "9b221ae5-3bfe-488b-8e6b-9d260e7ff963", "country_name": "Luxembourg", "flag_url": "https://flags.restcountries.com/v5/svg/lu.svg" }
    },
    "correct_choice_id": "B"
  },
  {
    "index": 1,
    "type": "flag_choice",
    "prompt": { "country_id": "5edc4328-08c0-4be6-a6c6-982178d92da1", "flag_url": "https://flags.restcountries.com/v5/svg/de.svg" },
    "choices": {
      "A": { "country_id": "5edc4328-08c0-4be6-a6c6-982178d92da1", "country_name": "Germany", "flag_url": "https://flags.restcountries.com/v5/svg/de.svg" },
      "B": { "country_id": "addcd62d-2009-4b4e-b1f1-b2e8681e35f6", "country_name": "Austria", "flag_url": "https://flags.restcountries.com/v5/svg/at.svg" },
      "C": { "country_id": "1b817a80-763d-49a1-9e91-784cfef6f710", "country_name": "Belgium", "flag_url": "https://flags.restcountries.com/v5/svg/be.svg" },
      "D": { "country_id": "01c13a41-b555-4bd7-84f3-63da82316957", "country_name": "Switzerland", "flag_url": "https://flags.restcountries.com/v5/svg/ch.svg" }
    },
    "correct_choice_id": "A"
  },
  {
    "index": 2,
    "type": "flag_choice",
    "prompt": { "country_id": "3792a327-56bf-45e1-82b5-23fdc6893b21", "flag_url": "https://flags.restcountries.com/v5/svg/it.svg" },
    "choices": {
      "A": { "country_id": "d7ed2275-16ed-4f92-bf24-c94500a0320d", "country_name": "Ireland", "flag_url": "https://flags.restcountries.com/v5/svg/ie.svg" },
      "B": { "country_id": "6ff40fc0-979f-4466-8876-52bfea556f1f", "country_name": "Hungary", "flag_url": "https://flags.restcountries.com/v5/svg/hu.svg" },
      "C": { "country_id": "3792a327-56bf-45e1-82b5-23fdc6893b21", "country_name": "Italy", "flag_url": "https://flags.restcountries.com/v5/svg/it.svg" },
      "D": { "country_id": "c1e7f9e2-6580-4115-9ff8-6b0e72fd7b8f", "country_name": "Malta", "flag_url": "https://flags.restcountries.com/v5/svg/mt.svg" }
    },
    "correct_choice_id": "C"
  },
  {
    "index": 3,
    "type": "flag_choice",
    "prompt": { "country_id": "cb089fe4-e471-4136-ae28-6db2b9059f48", "flag_url": "https://flags.restcountries.com/v5/svg/es.svg" },
    "choices": {
      "A": { "country_id": "7d90f920-0cbd-4422-8773-0e54769ca381", "country_name": "Portugal", "flag_url": "https://flags.restcountries.com/v5/svg/pt.svg" },
      "B": { "country_id": "34b58cf2-c27c-4022-a79e-a097521ad931", "country_name": "Andorra", "flag_url": "https://flags.restcountries.com/v5/svg/ad.svg" },
      "C": { "country_id": "67efc8c3-9d9b-48eb-a5dd-1300041747dd", "country_name": "Monaco", "flag_url": "https://flags.restcountries.com/v5/svg/mc.svg" },
      "D": { "country_id": "cb089fe4-e471-4136-ae28-6db2b9059f48", "country_name": "Spain", "flag_url": "https://flags.restcountries.com/v5/svg/es.svg" }
    },
    "correct_choice_id": "D"
  },
  {
    "index": 4,
    "type": "flag_choice",
    "prompt": { "country_id": "7d90f920-0cbd-4422-8773-0e54769ca381", "flag_url": "https://flags.restcountries.com/v5/svg/pt.svg" },
    "choices": {
      "A": { "country_id": "7d90f920-0cbd-4422-8773-0e54769ca381", "country_name": "Portugal", "flag_url": "https://flags.restcountries.com/v5/svg/pt.svg" },
      "B": { "country_id": "cb089fe4-e471-4136-ae28-6db2b9059f48", "country_name": "Spain", "flag_url": "https://flags.restcountries.com/v5/svg/es.svg" },
      "C": { "country_id": "3a997875-1de0-456f-ad89-3f9ecf7467b9", "country_name": "Greece", "flag_url": "https://flags.restcountries.com/v5/svg/gr.svg" },
      "D": { "country_id": "fe0b43c1-ce10-45a3-9ec0-57ed8ed745ac", "country_name": "Cyprus", "flag_url": "https://flags.restcountries.com/v5/svg/cy.svg" }
    },
    "correct_choice_id": "A"
  }
]',
'[
  {"question_index":0,"choice_id":"B","is_correct":true,"answered_at":"2026-11-20T18:00:30.000Z"},
  {"question_index":1,"choice_id":"A","is_correct":true,"answered_at":"2026-11-20T18:01:00.000Z"},
  {"question_index":2,"choice_id":"C","is_correct":true,"answered_at":"2026-11-20T18:01:30.000Z"},
  {"question_index":3,"choice_id":"D","is_correct":true,"answered_at":"2026-11-20T18:02:00.000Z"},
  {"question_index":4,"choice_id":"B","is_correct":false,"answered_at":"2026-11-20T18:02:30.000Z"}
]',
  '2026-11-20 18:02:30', '2026-11-20 18:00:00', '2026-11-20 18:02:30'
);

-- admin · all continents · completed · 5/5 correct (100%)
INSERT INTO quiz_attempts
  (id, user_id, quiz_type, status, score, current_question_index, total_questions,
   continents, focus_undiscovered, questions, answers, last_answered_at, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000102',
  '00000000-0000-4000-8000-000000000001',
  'flag_choice', 'completed', 100, 5, 5,
  NULL, FALSE,
'[
  {
    "index": 0,
    "type": "flag_choice",
    "prompt": { "country_id": "5036bf90-2c9a-4ee0-9697-ec05fbee2850", "flag_url": "https://flags.restcountries.com/v5/svg/jp.svg" },
    "choices": {
      "A": { "country_id": "3ddbfc95-3f4b-4c79-b18b-858fa90f263f", "country_name": "South Korea", "flag_url": "https://flags.restcountries.com/v5/svg/kr.svg" },
      "B": { "country_id": "4866dd59-4f00-4339-a458-20ccd3594d50", "country_name": "Bangladesh", "flag_url": "https://flags.restcountries.com/v5/svg/bd.svg" },
      "C": { "country_id": "5036bf90-2c9a-4ee0-9697-ec05fbee2850", "country_name": "Japan", "flag_url": "https://flags.restcountries.com/v5/svg/jp.svg" },
      "D": { "country_id": "ce5d86e7-4138-435e-9b2e-65623b351bff", "country_name": "Palau", "flag_url": "https://flags.restcountries.com/v5/svg/pw.svg" }
    },
    "correct_choice_id": "C"
  },
  {
    "index": 1,
    "type": "flag_choice",
    "prompt": { "country_id": "d5973235-ba37-4859-b02f-3d84843d847e", "flag_url": "https://flags.restcountries.com/v5/svg/br.svg" },
    "choices": {
      "A": { "country_id": "d5973235-ba37-4859-b02f-3d84843d847e", "country_name": "Brazil", "flag_url": "https://flags.restcountries.com/v5/svg/br.svg" },
      "B": { "country_id": "7d90f920-0cbd-4422-8773-0e54769ca381", "country_name": "Portugal", "flag_url": "https://flags.restcountries.com/v5/svg/pt.svg" },
      "C": { "country_id": "30893c39-4e0e-4f35-adfb-b445ec8e504b", "country_name": "Argentina", "flag_url": "https://flags.restcountries.com/v5/svg/ar.svg" },
      "D": { "country_id": "3216366e-b426-4d8e-ae7e-855a21b44259", "country_name": "Colombia", "flag_url": "https://flags.restcountries.com/v5/svg/co.svg" }
    },
    "correct_choice_id": "A"
  },
  {
    "index": 2,
    "type": "flag_choice",
    "prompt": { "country_id": "189581ed-44b0-47d7-9849-6b097401a7d6", "flag_url": "https://flags.restcountries.com/v5/svg/ca.svg" },
    "choices": {
      "A": { "country_id": "467fe370-98e1-4de6-acef-4daa4db4b765", "country_name": "United States", "flag_url": "https://flags.restcountries.com/v5/svg/us.svg" },
      "B": { "country_id": "189581ed-44b0-47d7-9849-6b097401a7d6", "country_name": "Canada", "flag_url": "https://flags.restcountries.com/v5/svg/ca.svg" },
      "C": { "country_id": "6d850629-e5f5-496e-8adc-59d92764ef1b", "country_name": "Peru", "flag_url": "https://flags.restcountries.com/v5/svg/pe.svg" },
      "D": { "country_id": "addcd62d-2009-4b4e-b1f1-b2e8681e35f6", "country_name": "Austria", "flag_url": "https://flags.restcountries.com/v5/svg/at.svg" }
    },
    "correct_choice_id": "B"
  },
  {
    "index": 3,
    "type": "flag_choice",
    "prompt": { "country_id": "a83e9715-42b6-46fe-943a-e8123931250e", "flag_url": "https://flags.restcountries.com/v5/svg/eg.svg" },
    "choices": {
      "A": { "country_id": "2f4a958b-3751-41c6-9322-9fb458f17c68", "country_name": "Syria", "flag_url": "https://flags.restcountries.com/v5/svg/sy.svg" },
      "B": { "country_id": "62333f6d-8feb-464a-aaf7-be1710511099", "country_name": "Iraq", "flag_url": "https://flags.restcountries.com/v5/svg/iq.svg" },
      "C": { "country_id": "a99959b3-c23d-458d-b7c2-290c22e27d0a", "country_name": "Yemen", "flag_url": "https://flags.restcountries.com/v5/svg/ye.svg" },
      "D": { "country_id": "a83e9715-42b6-46fe-943a-e8123931250e", "country_name": "Egypt", "flag_url": "https://flags.restcountries.com/v5/svg/eg.svg" }
    },
    "correct_choice_id": "D"
  },
  {
    "index": 4,
    "type": "flag_choice",
    "prompt": { "country_id": "f1c2a150-5c51-403a-a490-dde2a0691661", "flag_url": "https://flags.restcountries.com/v5/svg/au.svg" },
    "choices": {
      "A": { "country_id": "a47b7a04-29d7-406f-a87d-5e40891b54c6", "country_name": "New Zealand", "flag_url": "https://flags.restcountries.com/v5/svg/nz.svg" },
      "B": { "country_id": "f1c2a150-5c51-403a-a490-dde2a0691661", "country_name": "Australia", "flag_url": "https://flags.restcountries.com/v5/svg/au.svg" },
      "C": { "country_id": "02bebfdf-f7a3-4e25-8367-dc1f2f8abe31", "country_name": "Fiji", "flag_url": "https://flags.restcountries.com/v5/svg/fj.svg" },
      "D": { "country_id": "04f856df-5827-486d-a5a9-9788eb95bd44", "country_name": "United Kingdom", "flag_url": "https://flags.restcountries.com/v5/svg/gb.svg" }
    },
    "correct_choice_id": "B"
  }
]',
'[
  {"question_index":0,"choice_id":"C","is_correct":true,"answered_at":"2026-11-22T09:30:30.000Z"},
  {"question_index":1,"choice_id":"A","is_correct":true,"answered_at":"2026-11-22T09:31:00.000Z"},
  {"question_index":2,"choice_id":"B","is_correct":true,"answered_at":"2026-11-22T09:31:30.000Z"},
  {"question_index":3,"choice_id":"D","is_correct":true,"answered_at":"2026-11-22T09:32:00.000Z"},
  {"question_index":4,"choice_id":"B","is_correct":true,"answered_at":"2026-11-22T09:32:30.000Z"}
]',
  '2026-11-22 09:32:30', '2026-11-22 09:30:00', '2026-11-22 09:32:30'
);

-- admin · Asia · focus on undiscovered countries · in_progress · 1/2 correct (50%)
INSERT INTO quiz_attempts
  (id, user_id, quiz_type, status, score, current_question_index, total_questions,
   continents, focus_undiscovered, questions, answers, last_answered_at, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000103',
  '00000000-0000-4000-8000-000000000001',
  'flag_choice', 'in_progress', 50, 2, 5,
  '["Asia"]', TRUE,
'[
  {
    "index": 0,
    "type": "flag_choice",
    "prompt": { "country_id": "26cc76fd-51ce-4dc3-8f55-45e12c22a316", "flag_url": "https://flags.restcountries.com/v5/svg/cn.svg" },
    "choices": {
      "A": { "country_id": "267070d4-87b8-4f1f-a49e-f74aca4875f3", "country_name": "Vietnam", "flag_url": "https://flags.restcountries.com/v5/svg/vn.svg" },
      "B": { "country_id": "26cc76fd-51ce-4dc3-8f55-45e12c22a316", "country_name": "China", "flag_url": "https://flags.restcountries.com/v5/svg/cn.svg" },
      "C": { "country_id": "96cbc983-3aeb-4ca9-8b29-a5fa8a8485fe", "country_name": "Kyrgyzstan", "flag_url": "https://flags.restcountries.com/v5/svg/kg.svg" },
      "D": { "country_id": "9eac2d6e-eecd-4492-81c2-0935161d0c0c", "country_name": "Turkey", "flag_url": "https://flags.restcountries.com/v5/svg/tr.svg" }
    },
    "correct_choice_id": "B"
  },
  {
    "index": 1,
    "type": "flag_choice",
    "prompt": { "country_id": "93f4d0b3-e809-4868-bf9e-80d03554681f", "flag_url": "https://flags.restcountries.com/v5/svg/in.svg" },
    "choices": {
      "A": { "country_id": "7d5a23ee-2af6-4521-86f9-4bae90953183", "country_name": "Nepal", "flag_url": "https://flags.restcountries.com/v5/svg/np.svg" },
      "B": { "country_id": "77bc80aa-e184-4c86-9f6e-57e50a618e50", "country_name": "Sri Lanka", "flag_url": "https://flags.restcountries.com/v5/svg/lk.svg" },
      "C": { "country_id": "93f4d0b3-e809-4868-bf9e-80d03554681f", "country_name": "India", "flag_url": "https://flags.restcountries.com/v5/svg/in.svg" },
      "D": { "country_id": "4866dd59-4f00-4339-a458-20ccd3594d50", "country_name": "Bangladesh", "flag_url": "https://flags.restcountries.com/v5/svg/bd.svg" }
    },
    "correct_choice_id": "C"
  },
  {
    "index": 2,
    "type": "flag_choice",
    "prompt": { "country_id": "3ddbfc95-3f4b-4c79-b18b-858fa90f263f", "flag_url": "https://flags.restcountries.com/v5/svg/kr.svg" },
    "choices": {
      "A": { "country_id": "3ddbfc95-3f4b-4c79-b18b-858fa90f263f", "country_name": "South Korea", "flag_url": "https://flags.restcountries.com/v5/svg/kr.svg" },
      "B": { "country_id": "731432fd-979c-487a-8368-fdcad2e48b89", "country_name": "North Korea", "flag_url": "https://flags.restcountries.com/v5/svg/kp.svg" },
      "C": { "country_id": "5036bf90-2c9a-4ee0-9697-ec05fbee2850", "country_name": "Japan", "flag_url": "https://flags.restcountries.com/v5/svg/jp.svg" },
      "D": { "country_id": "bc5289ca-6e29-443b-8c80-2681e982e32a", "country_name": "Mongolia", "flag_url": "https://flags.restcountries.com/v5/svg/mn.svg" }
    },
    "correct_choice_id": "A"
  },
  {
    "index": 3,
    "type": "flag_choice",
    "prompt": { "country_id": "b3e60194-aeb6-4828-ac07-bb2d238f2674", "flag_url": "https://flags.restcountries.com/v5/svg/th.svg" },
    "choices": {
      "A": { "country_id": "dcf22c95-63ab-47ed-a52d-460cc41ad0ee", "country_name": "Cambodia", "flag_url": "https://flags.restcountries.com/v5/svg/kh.svg" },
      "B": { "country_id": "b3e60194-aeb6-4828-ac07-bb2d238f2674", "country_name": "Thailand", "flag_url": "https://flags.restcountries.com/v5/svg/th.svg" },
      "C": { "country_id": "862aada4-c139-4327-9719-26b89ac9c1b9", "country_name": "Laos", "flag_url": "https://flags.restcountries.com/v5/svg/la.svg" },
      "D": { "country_id": "c0053435-cce9-45fe-ad3a-a3ce50c9ef2a", "country_name": "Myanmar", "flag_url": "https://flags.restcountries.com/v5/svg/mm.svg" }
    },
    "correct_choice_id": "B"
  },
  {
    "index": 4,
    "type": "flag_choice",
    "prompt": { "country_id": "267070d4-87b8-4f1f-a49e-f74aca4875f3", "flag_url": "https://flags.restcountries.com/v5/svg/vn.svg" },
    "choices": {
      "A": { "country_id": "26cc76fd-51ce-4dc3-8f55-45e12c22a316", "country_name": "China", "flag_url": "https://flags.restcountries.com/v5/svg/cn.svg" },
      "B": { "country_id": "5c94ee1a-3a4d-4451-9596-ad0a1b250db5", "country_name": "Malaysia", "flag_url": "https://flags.restcountries.com/v5/svg/my.svg" },
      "C": { "country_id": "267070d4-87b8-4f1f-a49e-f74aca4875f3", "country_name": "Vietnam", "flag_url": "https://flags.restcountries.com/v5/svg/vn.svg" },
      "D": { "country_id": "5fb9f226-c7d8-494f-bd70-3cd34a953da6", "country_name": "Indonesia", "flag_url": "https://flags.restcountries.com/v5/svg/id.svg" }
    },
    "correct_choice_id": "C"
  }
]',
'[
  {"question_index":0,"choice_id":"B","is_correct":true,"answered_at":"2026-11-25T20:15:30.000Z"},
  {"question_index":1,"choice_id":"D","is_correct":false,"answered_at":"2026-11-25T20:16:00.000Z"}
]',
  '2026-11-25 20:16:00', '2026-11-25 20:15:00', '2026-11-25 20:16:00'
);

-- user · Africa · completed · 3/5 correct (60%)
INSERT INTO quiz_attempts
  (id, user_id, quiz_type, status, score, current_question_index, total_questions,
   continents, focus_undiscovered, questions, answers, last_answered_at, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000002',
  'flag_choice', 'completed', 60, 5, 5,
  '["Africa"]', FALSE,
'[
  {
    "index": 0,
    "type": "flag_choice",
    "prompt": { "country_id": "044a1d03-fb26-440d-9fc6-2df5bcdb17f2", "flag_url": "https://flags.restcountries.com/v5/svg/ma.svg" },
    "choices": {
      "A": { "country_id": "044a1d03-fb26-440d-9fc6-2df5bcdb17f2", "country_name": "Morocco", "flag_url": "https://flags.restcountries.com/v5/svg/ma.svg" },
      "B": { "country_id": "d3df8732-939e-464d-bd4e-9f0268321468", "country_name": "Tunisia", "flag_url": "https://flags.restcountries.com/v5/svg/tn.svg" },
      "C": { "country_id": "e58f7deb-1d4a-4886-9593-2f9570ea339f", "country_name": "Algeria", "flag_url": "https://flags.restcountries.com/v5/svg/dz.svg" },
      "D": { "country_id": "0c45fa23-c4e3-4b07-a83b-74dd3276e390", "country_name": "Libya", "flag_url": "https://flags.restcountries.com/v5/svg/ly.svg" }
    },
    "correct_choice_id": "A"
  },
  {
    "index": 1,
    "type": "flag_choice",
    "prompt": { "country_id": "b1bd6843-8e2b-4222-bc67-8a0601623c2e", "flag_url": "https://flags.restcountries.com/v5/svg/ng.svg" },
    "choices": {
      "A": { "country_id": "b391d472-bfdf-4d7a-b49d-c4f254ec5200", "country_name": "Niger", "flag_url": "https://flags.restcountries.com/v5/svg/ne.svg" },
      "B": { "country_id": "b1bd6843-8e2b-4222-bc67-8a0601623c2e", "country_name": "Nigeria", "flag_url": "https://flags.restcountries.com/v5/svg/ng.svg" },
      "C": { "country_id": "546d071a-82f7-43f8-9a3b-90349b8c29bc", "country_name": "Ghana", "flag_url": "https://flags.restcountries.com/v5/svg/gh.svg" },
      "D": { "country_id": "33fed333-d94e-4ed0-8549-b5e3e8024c9e", "country_name": "Cameroon", "flag_url": "https://flags.restcountries.com/v5/svg/cm.svg" }
    },
    "correct_choice_id": "B"
  },
  {
    "index": 2,
    "type": "flag_choice",
    "prompt": { "country_id": "c84e27f5-05fb-4ea8-b9b3-118902bedc44", "flag_url": "https://flags.restcountries.com/v5/svg/ke.svg" },
    "choices": {
      "A": { "country_id": "8dc474d1-80bc-47bc-9af1-9ebc7b45d326", "country_name": "Uganda", "flag_url": "https://flags.restcountries.com/v5/svg/ug.svg" },
      "B": { "country_id": "54dfaa56-3bfa-4982-9bc9-06e96272d3d9", "country_name": "Tanzania", "flag_url": "https://flags.restcountries.com/v5/svg/tz.svg" },
      "C": { "country_id": "c84e27f5-05fb-4ea8-b9b3-118902bedc44", "country_name": "Kenya", "flag_url": "https://flags.restcountries.com/v5/svg/ke.svg" },
      "D": { "country_id": "bf18835e-1b04-49fb-8121-799dfafc85d8", "country_name": "Ethiopia", "flag_url": "https://flags.restcountries.com/v5/svg/et.svg" }
    },
    "correct_choice_id": "C"
  },
  {
    "index": 3,
    "type": "flag_choice",
    "prompt": { "country_id": "9ad4932d-0bb6-44f1-8d0f-4bcb60a51103", "flag_url": "https://flags.restcountries.com/v5/svg/za.svg" },
    "choices": {
      "A": { "country_id": "6e0dde95-d353-4c5f-8749-7236e6593aef", "country_name": "Zimbabwe", "flag_url": "https://flags.restcountries.com/v5/svg/zw.svg" },
      "B": { "country_id": "d3b511e6-ffc0-491e-b705-d0b2ac649aa4", "country_name": "Botswana", "flag_url": "https://flags.restcountries.com/v5/svg/bw.svg" },
      "C": { "country_id": "c5218fc9-594e-4b64-b5ea-1e8426ac8e6a", "country_name": "Namibia", "flag_url": "https://flags.restcountries.com/v5/svg/na.svg" },
      "D": { "country_id": "9ad4932d-0bb6-44f1-8d0f-4bcb60a51103", "country_name": "South Africa", "flag_url": "https://flags.restcountries.com/v5/svg/za.svg" }
    },
    "correct_choice_id": "D"
  },
  {
    "index": 4,
    "type": "flag_choice",
    "prompt": { "country_id": "32f7d76b-f9ac-4f6d-8cfc-530b2870c64a", "flag_url": "https://flags.restcountries.com/v5/svg/sn.svg" },
    "choices": {
      "A": { "country_id": "c162c2de-3e0a-4fe1-bb74-12b7a30313fa", "country_name": "Mali", "flag_url": "https://flags.restcountries.com/v5/svg/ml.svg" },
      "B": { "country_id": "32f7d76b-f9ac-4f6d-8cfc-530b2870c64a", "country_name": "Senegal", "flag_url": "https://flags.restcountries.com/v5/svg/sn.svg" },
      "C": { "country_id": "c08655db-bb7f-49ba-a6a3-9c287f302652", "country_name": "Guinea", "flag_url": "https://flags.restcountries.com/v5/svg/gn.svg" },
      "D": { "country_id": "867b2120-2c32-4655-8df2-0cc0d668b1cc", "country_name": "Gambia", "flag_url": "https://flags.restcountries.com/v5/svg/gm.svg" }
    },
    "correct_choice_id": "B"
  }
]',
'[
  {"question_index":0,"choice_id":"A","is_correct":true,"answered_at":"2026-11-21T12:00:30.000Z"},
  {"question_index":1,"choice_id":"B","is_correct":true,"answered_at":"2026-11-21T12:01:00.000Z"},
  {"question_index":2,"choice_id":"A","is_correct":false,"answered_at":"2026-11-21T12:01:30.000Z"},
  {"question_index":3,"choice_id":"D","is_correct":true,"answered_at":"2026-11-21T12:02:00.000Z"},
  {"question_index":4,"choice_id":"C","is_correct":false,"answered_at":"2026-11-21T12:02:30.000Z"}
]',
  '2026-11-21 12:02:30', '2026-11-21 12:00:00', '2026-11-21 12:02:30'
);

-- user · North America + South America · focus on undiscovered countries · completed · 2/5 correct (40%)
INSERT INTO quiz_attempts
  (id, user_id, quiz_type, status, score, current_question_index, total_questions,
   continents, focus_undiscovered, questions, answers, last_answered_at, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000202',
  '00000000-0000-4000-8000-000000000002',
  'flag_choice', 'completed', 40, 5, 5,
  '["North America","South America"]', TRUE,
'[
  {
    "index": 0,
    "type": "flag_choice",
    "prompt": { "country_id": "467fe370-98e1-4de6-acef-4daa4db4b765", "flag_url": "https://flags.restcountries.com/v5/svg/us.svg" },
    "choices": {
      "A": { "country_id": "7e570a87-d8c5-4e38-8f64-9af71b56f048", "country_name": "Panama", "flag_url": "https://flags.restcountries.com/v5/svg/pa.svg" },
      "B": { "country_id": "467fe370-98e1-4de6-acef-4daa4db4b765", "country_name": "United States", "flag_url": "https://flags.restcountries.com/v5/svg/us.svg" },
      "C": { "country_id": "8defdb3c-4cab-471e-bd1c-537856304f26", "country_name": "Puerto Rico", "flag_url": "https://flags.restcountries.com/v5/svg/pr.svg" },
      "D": { "country_id": "eba2cfe5-de51-4b20-ac4b-6c99ba604469", "country_name": "Cuba", "flag_url": "https://flags.restcountries.com/v5/svg/cu.svg" }
    },
    "correct_choice_id": "B"
  },
  {
    "index": 1,
    "type": "flag_choice",
    "prompt": { "country_id": "7adb8004-c9bb-4cea-8e31-3f9f322b7177", "flag_url": "https://flags.restcountries.com/v5/svg/mx.svg" },
    "choices": {
      "A": { "country_id": "2ee55712-e7ba-462c-939c-70f5bb0800d3", "country_name": "Guatemala", "flag_url": "https://flags.restcountries.com/v5/svg/gt.svg" },
      "B": { "country_id": "08b82fe0-3969-43ee-9d70-14d6fefff544", "country_name": "Belize", "flag_url": "https://flags.restcountries.com/v5/svg/bz.svg" },
      "C": { "country_id": "7adb8004-c9bb-4cea-8e31-3f9f322b7177", "country_name": "Mexico", "flag_url": "https://flags.restcountries.com/v5/svg/mx.svg" },
      "D": { "country_id": "7064c4cf-d0ca-4daa-8601-defc1c2a6886", "country_name": "Honduras", "flag_url": "https://flags.restcountries.com/v5/svg/hn.svg" }
    },
    "correct_choice_id": "C"
  },
  {
    "index": 2,
    "type": "flag_choice",
    "prompt": { "country_id": "30893c39-4e0e-4f35-adfb-b445ec8e504b", "flag_url": "https://flags.restcountries.com/v5/svg/ar.svg" },
    "choices": {
      "A": { "country_id": "e369ee51-9378-4cbf-9e5c-272bd4b85def", "country_name": "Uruguay", "flag_url": "https://flags.restcountries.com/v5/svg/uy.svg" },
      "B": { "country_id": "234fd022-72b2-4048-9208-466ed30b08ff", "country_name": "El Salvador", "flag_url": "https://flags.restcountries.com/v5/svg/sv.svg" },
      "C": { "country_id": "3c0ee6f0-b87e-40b4-8a5f-0c4bfe83910a", "country_name": "Nicaragua", "flag_url": "https://flags.restcountries.com/v5/svg/ni.svg" },
      "D": { "country_id": "30893c39-4e0e-4f35-adfb-b445ec8e504b", "country_name": "Argentina", "flag_url": "https://flags.restcountries.com/v5/svg/ar.svg" }
    },
    "correct_choice_id": "D"
  },
  {
    "index": 3,
    "type": "flag_choice",
    "prompt": { "country_id": "27ca4ad2-28e5-4b2d-9ebe-b99db29cc0ce", "flag_url": "https://flags.restcountries.com/v5/svg/cl.svg" },
    "choices": {
      "A": { "country_id": "27ca4ad2-28e5-4b2d-9ebe-b99db29cc0ce", "country_name": "Chile", "flag_url": "https://flags.restcountries.com/v5/svg/cl.svg" },
      "B": { "country_id": "eba2cfe5-de51-4b20-ac4b-6c99ba604469", "country_name": "Cuba", "flag_url": "https://flags.restcountries.com/v5/svg/cu.svg" },
      "C": { "country_id": "8defdb3c-4cab-471e-bd1c-537856304f26", "country_name": "Puerto Rico", "flag_url": "https://flags.restcountries.com/v5/svg/pr.svg" },
      "D": { "country_id": "b8e21e39-eaa9-49a9-be88-0916b658da53", "country_name": "Paraguay", "flag_url": "https://flags.restcountries.com/v5/svg/py.svg" }
    },
    "correct_choice_id": "A"
  },
  {
    "index": 4,
    "type": "flag_choice",
    "prompt": { "country_id": "3216366e-b426-4d8e-ae7e-855a21b44259", "flag_url": "https://flags.restcountries.com/v5/svg/co.svg" },
    "choices": {
      "A": { "country_id": "a5db1334-c066-499a-8cf5-320338e3d97e", "country_name": "Ecuador", "flag_url": "https://flags.restcountries.com/v5/svg/ec.svg" },
      "B": { "country_id": "acee8434-bf4d-4018-aac2-8bd2c256b280", "country_name": "Venezuela", "flag_url": "https://flags.restcountries.com/v5/svg/ve.svg" },
      "C": { "country_id": "3216366e-b426-4d8e-ae7e-855a21b44259", "country_name": "Colombia", "flag_url": "https://flags.restcountries.com/v5/svg/co.svg" },
      "D": { "country_id": "314e6a73-819a-4ae4-bed1-c4387287e9e9", "country_name": "Bolivia", "flag_url": "https://flags.restcountries.com/v5/svg/bo.svg" }
    },
    "correct_choice_id": "C"
  }
]',
'[
  {"question_index":0,"choice_id":"B","is_correct":true,"answered_at":"2026-11-24T17:45:30.000Z"},
  {"question_index":1,"choice_id":"A","is_correct":false,"answered_at":"2026-11-24T17:46:00.000Z"},
  {"question_index":2,"choice_id":"A","is_correct":false,"answered_at":"2026-11-24T17:46:30.000Z"},
  {"question_index":3,"choice_id":"C","is_correct":false,"answered_at":"2026-11-24T17:47:00.000Z"},
  {"question_index":4,"choice_id":"C","is_correct":true,"answered_at":"2026-11-24T17:47:30.000Z"}
]',
  '2026-11-24 17:47:30', '2026-11-24 17:45:00', '2026-11-24 17:47:30'
);

-- user · Oceania · in_progress · 0/0 correct (0%)
INSERT INTO quiz_attempts
  (id, user_id, quiz_type, status, score, current_question_index, total_questions,
   continents, focus_undiscovered, questions, answers, last_answered_at, created_at, updated_at)
VALUES (
  '00000000-0000-4000-8000-000000000203',
  '00000000-0000-4000-8000-000000000002',
  'flag_choice', 'in_progress', 0, 0, 5,
  '["Oceania"]', FALSE,
'[
  {
    "index": 0,
    "type": "flag_choice",
    "prompt": { "country_id": "a47b7a04-29d7-406f-a87d-5e40891b54c6", "flag_url": "https://flags.restcountries.com/v5/svg/nz.svg" },
    "choices": {
      "A": { "country_id": "f1c2a150-5c51-403a-a490-dde2a0691661", "country_name": "Australia", "flag_url": "https://flags.restcountries.com/v5/svg/au.svg" },
      "B": { "country_id": "a47b7a04-29d7-406f-a87d-5e40891b54c6", "country_name": "New Zealand", "flag_url": "https://flags.restcountries.com/v5/svg/nz.svg" },
      "C": { "country_id": "02bebfdf-f7a3-4e25-8367-dc1f2f8abe31", "country_name": "Fiji", "flag_url": "https://flags.restcountries.com/v5/svg/fj.svg" },
      "D": { "country_id": "40d246e7-27d1-4f20-909e-525cbabbfe74", "country_name": "Tuvalu", "flag_url": "https://flags.restcountries.com/v5/svg/tv.svg" }
    },
    "correct_choice_id": "B"
  },
  {
    "index": 1,
    "type": "flag_choice",
    "prompt": { "country_id": "02bebfdf-f7a3-4e25-8367-dc1f2f8abe31", "flag_url": "https://flags.restcountries.com/v5/svg/fj.svg" },
    "choices": {
      "A": { "country_id": "02bebfdf-f7a3-4e25-8367-dc1f2f8abe31", "country_name": "Fiji", "flag_url": "https://flags.restcountries.com/v5/svg/fj.svg" },
      "B": { "country_id": "40d246e7-27d1-4f20-909e-525cbabbfe74", "country_name": "Tuvalu", "flag_url": "https://flags.restcountries.com/v5/svg/tv.svg" },
      "C": { "country_id": "e5ab8074-2bab-4a02-b68d-cccd1ed7ffa0", "country_name": "Solomon Islands", "flag_url": "https://flags.restcountries.com/v5/svg/sb.svg" },
      "D": { "country_id": "6d05bc40-e890-437c-80d8-0afc9c4664e9", "country_name": "Naoero", "flag_url": "https://flags.restcountries.com/v5/svg/nr.svg" }
    },
    "correct_choice_id": "A"
  },
  {
    "index": 2,
    "type": "flag_choice",
    "prompt": { "country_id": "7f86f2b6-b559-4322-aefd-bb92912f91d0", "flag_url": "https://flags.restcountries.com/v5/svg/pg.svg" },
    "choices": {
      "A": { "country_id": "e5ab8074-2bab-4a02-b68d-cccd1ed7ffa0", "country_name": "Solomon Islands", "flag_url": "https://flags.restcountries.com/v5/svg/sb.svg" },
      "B": { "country_id": "53a65ecd-17d4-49ad-b381-4910e1b19f2b", "country_name": "Vanuatu", "flag_url": "https://flags.restcountries.com/v5/svg/vu.svg" },
      "C": { "country_id": "7f86f2b6-b559-4322-aefd-bb92912f91d0", "country_name": "Papua New Guinea", "flag_url": "https://flags.restcountries.com/v5/svg/pg.svg" },
      "D": { "country_id": "8b58f6f9-6352-47d8-8ebb-6974f188b0df", "country_name": "Tonga", "flag_url": "https://flags.restcountries.com/v5/svg/to.svg" }
    },
    "correct_choice_id": "C"
  },
  {
    "index": 3,
    "type": "flag_choice",
    "prompt": { "country_id": "67ebd69f-800f-4afd-b296-919c688ea1c3", "flag_url": "https://flags.restcountries.com/v5/svg/ws.svg" },
    "choices": {
      "A": { "country_id": "8b58f6f9-6352-47d8-8ebb-6974f188b0df", "country_name": "Tonga", "flag_url": "https://flags.restcountries.com/v5/svg/to.svg" },
      "B": { "country_id": "1f9b8a31-a558-431e-a6a5-53cfe8bce98b", "country_name": "Kiribati", "flag_url": "https://flags.restcountries.com/v5/svg/ki.svg" },
      "C": { "country_id": "7b13c8f3-926c-4c2d-9c2a-9f7f73f16999", "country_name": "Marshall Islands", "flag_url": "https://flags.restcountries.com/v5/svg/mh.svg" },
      "D": { "country_id": "67ebd69f-800f-4afd-b296-919c688ea1c3", "country_name": "Samoa", "flag_url": "https://flags.restcountries.com/v5/svg/ws.svg" }
    },
    "correct_choice_id": "D"
  },
  {
    "index": 4,
    "type": "flag_choice",
    "prompt": { "country_id": "8b58f6f9-6352-47d8-8ebb-6974f188b0df", "flag_url": "https://flags.restcountries.com/v5/svg/to.svg" },
    "choices": {
      "A": { "country_id": "67ebd69f-800f-4afd-b296-919c688ea1c3", "country_name": "Samoa", "flag_url": "https://flags.restcountries.com/v5/svg/ws.svg" },
      "B": { "country_id": "8b58f6f9-6352-47d8-8ebb-6974f188b0df", "country_name": "Tonga", "flag_url": "https://flags.restcountries.com/v5/svg/to.svg" },
      "C": { "country_id": "70aeb4a0-bf3c-484c-8290-e24a880afab8", "country_name": "Niue", "flag_url": "https://flags.restcountries.com/v5/svg/nu.svg" },
      "D": { "country_id": "34e68156-42f9-415f-b3a4-0b0addce6fc0", "country_name": "Cook Islands", "flag_url": "https://flags.restcountries.com/v5/svg/ck.svg" }
    },
    "correct_choice_id": "B"
  }
]',
'[]',
  NULL, '2026-11-27 08:10:00', '2026-11-27 08:10:00'
);

-- Countries found by each user (= the questions answered correctly above)
INSERT INTO user_mastered_countries (user_id, country_id, created_at)
VALUES
  ('00000000-0000-4000-8000-000000000001', '25e71884-2002-4af3-9402-1b6084bbc5bf', '2026-11-20 18:00:30'), -- admin: France
  ('00000000-0000-4000-8000-000000000001', '5edc4328-08c0-4be6-a6c6-982178d92da1', '2026-11-20 18:01:00'), -- admin: Germany
  ('00000000-0000-4000-8000-000000000001', '3792a327-56bf-45e1-82b5-23fdc6893b21', '2026-11-20 18:01:30'), -- admin: Italy
  ('00000000-0000-4000-8000-000000000001', 'cb089fe4-e471-4136-ae28-6db2b9059f48', '2026-11-20 18:02:00'), -- admin: Spain
  ('00000000-0000-4000-8000-000000000001', '5036bf90-2c9a-4ee0-9697-ec05fbee2850', '2026-11-22 09:30:30'), -- admin: Japan
  ('00000000-0000-4000-8000-000000000001', 'd5973235-ba37-4859-b02f-3d84843d847e', '2026-11-22 09:31:00'), -- admin: Brazil
  ('00000000-0000-4000-8000-000000000001', '189581ed-44b0-47d7-9849-6b097401a7d6', '2026-11-22 09:31:30'), -- admin: Canada
  ('00000000-0000-4000-8000-000000000001', 'a83e9715-42b6-46fe-943a-e8123931250e', '2026-11-22 09:32:00'), -- admin: Egypt
  ('00000000-0000-4000-8000-000000000001', 'f1c2a150-5c51-403a-a490-dde2a0691661', '2026-11-22 09:32:30'), -- admin: Australia
  ('00000000-0000-4000-8000-000000000001', '26cc76fd-51ce-4dc3-8f55-45e12c22a316', '2026-11-25 20:15:30'), -- admin: China
  ('00000000-0000-4000-8000-000000000002', '044a1d03-fb26-440d-9fc6-2df5bcdb17f2', '2026-11-21 12:00:30'), -- user: Morocco
  ('00000000-0000-4000-8000-000000000002', 'b1bd6843-8e2b-4222-bc67-8a0601623c2e', '2026-11-21 12:01:00'), -- user: Nigeria
  ('00000000-0000-4000-8000-000000000002', '9ad4932d-0bb6-44f1-8d0f-4bcb60a51103', '2026-11-21 12:02:00'), -- user: South Africa
  ('00000000-0000-4000-8000-000000000002', '467fe370-98e1-4de6-acef-4daa4db4b765', '2026-11-24 17:45:30'), -- user: United States
  ('00000000-0000-4000-8000-000000000002', '3216366e-b426-4d8e-ae7e-855a21b44259', '2026-11-24 17:47:30'); -- user: Colombia
