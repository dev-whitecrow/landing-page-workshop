---
name: google-form-submit
description: >-
  Use this skill to guide non-developers on how to connect their custom HTML landing page to a Google Form to collect user data without building a backend database.
---

# Google Form Database Integration Guide

## Purpose
This skill helps the agent instruct the user on how to use Google Forms as a "backendless" database for their landing page. The agent will guide the user to extract the form `action` URL and the input `entry.XXXX` names, and then the agent will generate the custom HTML code.

## Workflow

### Step 1: Instruct the User to Create a Google Form
Tell the user (in simple terms) to do the following:
1. 구글 폼(Google Forms)에 접속해서 새로운 설문지를 만드세요.
2. 랜딩 페이지에서 수집하고 싶은 질문(예: 이름, 이메일, 전화번호 등)을 만드세요. (가장 간단하게 하나나 두 개만 만드는 것을 추천합니다.)
3. 우측 상단의 **보내기** 버튼을 누르고, `< >` (HTML 포함) 아이콘을 클릭한 뒤 코드를 복사해서 저(AI)에게 붙여넣어 주세요. 
   *(만약 코드 복사가 어렵다면, 미리보기 화면(눈 모양 아이콘)을 띄운 뒤 해당 페이지의 링크 주소를 복사해 주셔도 됩니다.)*

### Step 2: Extract the Data (Agent Task)
Once the user provides the HTML snippet or the URL:
- Look for the `<form action="https://docs.google.com/forms/d/e/.../formResponse">` URL.
- Look for the input fields and extract their `name` attributes (e.g., `name="entry.123456789"`).
- If the user only gave the URL, you must either read the URL content or politely ask the user to right-click > "Inspect" (검사) and find the `<form action="...">` and `<input name="entry...">` values. (Provide them with a very easy step-by-step screenshot/guide explanation).

### Step 3: Generate the Custom HTML Form
Once you have the `action` URL and `entry.XXXX` names, modify the user's landing page HTML.
Use the following pattern to prevent the page from redirecting to the Google Form thank you page:

```html
<!-- Hidden iframe to prevent redirect -->
<iframe name="hidden_iframe" id="hidden_iframe" style="display:none;" onload="if(submitted) { window.location='완료페이지.html';}"></iframe>

<form action="[GOOGLE_FORM_ACTION_URL]" method="POST" target="hidden_iframe" onsubmit="submitted=true;">
  <!-- User Name -->
  <label for="name">이름</label>
  <input type="text" id="name" name="entry.[XXXX_NAME_ID]" required>

  <!-- User Email -->
  <label for="email">이메일</label>
  <input type="email" id="email" name="entry.[XXXX_EMAIL_ID]" required>

  <button type="submit">신청하기</button>
</form>

<script>
  var submitted = false;
</script>
```

### Step 4: Explain and Verify
1. Explain to the user that the HTML form is now connected to their Google Form.
2. Ask them to test it out by entering dummy data on their local file and checking if it appears in their Google Forms "Responses" (응답) tab.
