// Message templates. {name} style fields are filled in from the contact; see FIELDS in oneclick.js.
// cat: reply = answers something they asked; personal = relationship; marketing = needs consent / DNC check; recruit = recruitment and team.
// v: [label, English, 中文]
const TEMPLATES = [
  { id: "enquiry", cat: "reply", name: "Reply to a listing enquiry", when: "Someone asked about a unit and hasn't had your reply.", v: [
    ["Unit is available", "Hi {name}, {intro}.\nThanks for your enquiry on {listing}.\nThe unit is still available. I can show it to you on {slot1} or {slot2}. Which works better?", "{name}您好，{intro}。\n谢谢您询问{listing}。\n单位还在，可以安排看房。{slot1} 或 {slot2}，哪个时间比较方便？"],
    ["Ask what they need first", "Hi {name}, {intro}.\nThanks for asking about {listing}. So I can point you to the right units, may I know your budget and when you hope to move in?", "{name}您好，{intro}。\n谢谢您询问{listing}。为了帮您找到合适的单位，方便告诉我您的预算和希望入住的时间吗？"],
    ["Unit is gone", "Hi {name}, {intro}.\nThanks for asking about {listing}. That unit has been taken. Would you like me to send you similar ones that are still available?", "{name}您好，{intro}。\n谢谢您询问{listing}。这个单位已经成交了。需要我发一些类似、还在的单位给您吗？"]] },
  { id: "doorknock", cat: "reply", name: "After a doorknock", when: "You met at the door and they gave you their number.", v: [
    ["Nice to meet you", "Hi {name}, {intro}. It was nice meeting you at your door.\nThis is my number. If you have any question about {listing}, just message me here.", "{name}您好，{intro}。很高兴在您家门口认识您。\n这是我的号码，如果对{listing}有任何问题，随时可以联系我。"],
    ["Send what they asked for", "Hi {name}, {intro}. We spoke at your door.\nAs promised, I'll send you {doc}. Is WhatsApp the best way to reach you?", "{name}您好，{intro}。我们在您家门口聊过。\n我会把{doc}发给您。用 WhatsApp 联系您方便吗？"]] },
  { id: "aftertele", cat: "reply", name: "After the telemarketer's call", when: "They asked for details on the call.", v: [
    ["Send details", "Hi {name}, {intro}. You spoke with my colleague and asked about {topic}.\nI'll send you the details here. When is a good time for a quick 5-minute call?", "{name}您好，{intro}。您和我的同事通过电话，想了解{topic}。\n我把资料发给您。什么时候方便聊 5 分钟？"],
    ["Offer two times", "Hi {name}, {intro}. Thanks for taking our call about {topic}.\nI can go through it with you on {slot1} or {slot2}. Which is better?", "{name}您好，{intro}。谢谢您接听我们关于{topic}的电话。\n我可以在 {slot1} 或 {slot2} 为您说明，哪个时间比较好？"]] },
  { id: "referral", cat: "reply", name: "First message to a referred person", when: "A client or friend gave you their number.", v: [
    ["Mention who referred", "Hi {name}, {intro}. {referrer} passed me your number and said you may have some questions about {topic}.\nIs it okay if I give you a short call this week?", "{name}您好，{intro}。{referrer} 把您的联系方式给了我，说您想了解{topic}。\n这个星期方便通个简短的电话吗？"],
    ["No rush", "Hi {name}, {intro}. {referrer} suggested we connect. No rush at all. When you want to talk about {topic}, I'm just a message away.", "{name}您好，{intro}。{referrer} 介绍我们认识。不急，您想聊{topic}的时候，随时发信息给我。"]] },
  { id: "nudge", cat: "reply", name: "Gentle nudge (no reply yet)", when: "You sent what they asked for and they've gone quiet. Twice at most.", v: [
    ["Did it reach you?", "Hi {name}, just checking that you received what I sent about {topic}. Any questions, I'm happy to explain.", "{name}您好，想确认一下您有没有收到我发的{topic}资料。有任何问题，我很乐意说明。"],
    ["Easy yes or no", "Hi {name}, are you still looking at {topic}? A simple yes or no is fine, so I know whether to keep you updated.", "{name}您好，您还在考虑{topic}吗？简单回复“是”或“不是”就可以，我就知道要不要继续跟您更新。"]] },
  { id: "firstmeet", cat: "reply", name: "Set the first meeting", when: "You've spoken and the next step is to sit down.", v: [
    ["Two slots", "Hi {name}, good talking to you. Shall we meet to go through {topic}? I'm free on {slot1} or {slot2}. Which suits you?", "{name}您好，很高兴和您聊天。我们见个面谈谈{topic}好吗？我 {slot1} 或 {slot2} 有空，哪个适合您？"],
    ["Offer Zoom", "Hi {name}, we can go through {topic} over a 20-minute Zoom if that's easier. {slot1} or {slot2}?", "{name}您好，如果方便，我们可以用 Zoom 花 20 分钟谈{topic}。{slot1} 还是 {slot2}？"]] },
  { id: "apptconfirm", cat: "reply", name: "Confirm the appointment", when: "The day before a meeting, viewing or showflat visit.", v: [
    ["Confirm", "Hi {name}, confirming our appointment on {when} at {place}. See you there. Message me if anything changes.", "{name}您好，跟您确认一下我们 {when} 在{place}的见面。到时见，如有变动请告诉我。"],
    ["What to bring", "Hi {name}, looking forward to seeing you on {when} at {place}. If you have it handy, please bring {doc} so I can work out your numbers.", "{name}您好，期待 {when} 在{place}见到您。如果方便，请带上{doc}，我好帮您计算。"]] },
  { id: "aftermeet", cat: "reply", name: "After the first meeting", when: "Same day: what you heard and what you'll do next.", v: [
    ["Recap", "Hi {name}, thanks for your time today. What I understood: {recap}.\nMy next step is {nextstep}. Did I miss anything?", "{name}您好，谢谢您今天抽空见面。我的理解是：{recap}。\n接下来我会{nextstep}。有没有遗漏的地方？"],
    ["Short thank-you", "Hi {name}, thank you for meeting me today. I'll {nextstep} and get back to you.", "{name}您好，谢谢您今天和我见面。我会{nextstep}，然后再回复您。"]] },
  { id: "afterview", cat: "reply", name: "After a viewing (buyer)", when: "The same day a buyer views a unit with you.", v: [
    ["Ask for a score", "Hi {name}, thanks for viewing {listing} today. From 1 to 10, how would you rate it, and what would make it a 10?", "{name}您好，谢谢您今天看了{listing}。如果 1 到 10 分，您会给几分？要怎样才会是 10 分？"],
    ["Next step", "Hi {name}, thanks for coming to see {listing}. Would you like me to check the recent transactions nearby, or arrange a second viewing?", "{name}您好，谢谢您来看{listing}。要我查一下附近最近的成交价，还是安排第二次看房？"]] },
  { id: "sellerupdate", cat: "reply", name: "Update to a seller", when: "Weekly, or after each viewing of their unit.", v: [
    ["Weekly update", "Hi {name}, here's this week's update on {listing}: {recap}.\nMy next step is {nextstep}.", "{name}您好，这是{listing}本周的进展：{recap}。\n接下来我会{nextstep}。"],
    ["After a viewing", "Hi {name}, a buyer viewed {listing} today. Their feedback: {recap}. I'll follow up and let you know.", "{name}您好，今天有买家看了{listing}。他们的反馈是：{recap}。我会跟进并告诉您。"]] },
  { id: "offer", cat: "reply", name: "During negotiation", when: "An offer or counter-offer is on the table.", v: [
    ["Update on the offer", "Hi {name}, an update on {listing}: {recap}. Can I call you to go through the options?", "{name}您好，{listing}有新进展：{recap}。方便我打电话跟您说明一下选择吗？"],
    ["Waiting for an answer", "Hi {name}, I'm still waiting to hear from the other side on {listing}. I'll update you the moment I do.", "{name}您好，{listing}那边还在等对方回复，一有消息我马上告诉您。"]] },
  { id: "senddoc", cat: "reply", name: "Send a document they asked for", when: "A floor plan, price list, calculation or comparison.", v: [
    ["Here it is", "Hi {name}, here's {doc} you asked for. Tell me if you'd like me to go through it with you.", "{name}您好，这是您要的{doc}。需要我为您说明的话，请告诉我。"],
    ["Point them to one thing", "Hi {name}, here's {doc}. The part to look at first is {recap}. Any questions, just ask.", "{name}您好，这是{doc}。可以先看{recap}这部分。有问题随时问我。"]] },
  { id: "checkback", cat: "reply", name: "Check back on the date they gave", when: "They said \"ask me again in June\" or \"after my MOP\", and the date has come.", v: [
    ["You asked me to", "Hi {name}, you asked me to check back with you around now about {topic}. Is it still something you're considering?", "{name}您好，您之前请我这个时候再联系您，关于{topic}。您还在考虑吗？"],
    ["Offer an update", "Hi {name}, as promised, I'm checking back on {topic}. Would an updated set of numbers help?", "{name}您好，按之前说好的，来跟您跟进{topic}。需要我给您更新一份最新的数字吗？"]] },
  { id: "missedcall", cat: "reply", name: "Missed call-back", when: "You called and they didn't pick up.", v: [
    ["Tried calling", "Hi {name}, {intro}. I tried calling you about {topic}. When is a good time to call back?", "{name}您好，{intro}。刚才打电话给您想谈{topic}。什么时候回拨比较方便？"],
    ["Text is fine", "Hi {name}, I missed you on the phone. If texting is easier, just reply here about {topic}.", "{name}您好，刚才没有联系上您。如果发信息比较方便，可以直接在这里回复我关于{topic}的事。"]] },
  { id: "missedappt", cat: "reply", name: "Missed appointment (one friendly re-book)", when: "They cancelled, or the slot passed.", v: [
    ["Re-book", "Hi {name}, no worries about missing each other. Shall we try again on {slot1} or {slot2}?", "{name}您好，没关系，这次没见到。我们改在 {slot1} 或 {slot2}，好吗？"],
    ["Leave it open", "Hi {name}, I understand things come up. Tell me when you're ready and I'll fit around your schedule.", "{name}您好，我明白临时有事。您准备好了再告诉我，我会配合您的时间。"]] },
  { id: "thankref", cat: "personal", name: "Thank someone for a referral", when: "The day you first speak to the person they sent.", v: [
    ["Thank you", "Hi {name}, thank you for introducing {referrer} to me. I'll take good care of them.", "{name}您好，谢谢您介绍 {referrer} 给我，我会好好照顾他们的。"],
    ["When it ends well", "Hi {name}, just to let you know, things went well with {referrer}. Thank you for trusting me with your friend.", "{name}您好，跟您说一声，{referrer} 的事情很顺利。谢谢您放心把朋友介绍给我。"]] },
  { id: "bday", cat: "personal", name: "Birthday wishes", when: "On the day. Pair it with a birthday card.", v: [
    ["Warm and short", "Happy birthday, {name}! 🎂\nWishing you good health and a great year ahead.", "{name}，生日快乐！🎂\n祝您身体健康，万事如意。"],
    ["For a client", "Happy birthday, {name}! 🎉\nHope you have a lovely day with your family.", "{name}，生日快乐！🎉\n祝您和家人度过愉快的一天。"]] },
  { id: "checkin", cat: "personal", name: "Check in with a past client", when: "Every few months after a deal closes.", v: [
    ["How's the home?", "Hi {name}, how have you been? Hope everything at home is going well. If you need anything, just message me.", "{name}您好，最近好吗？希望家里一切顺利。有需要随时找我。"],
    ["One year on", "Hi {name}, it's been a while since we completed {listing}. How is it going? I'm always happy to help.", "{name}您好，{listing}完成已经有一段时间了，一切都好吗？有需要我随时帮忙。"]] },
  { id: "askintro", cat: "marketing", name: "Ask for an introduction", when: "Once, a few weeks after a good outcome.", v: [
    ["Simple ask", "Hi {name}, it was a pleasure helping you. If a friend or family member is thinking of buying, selling or renting, would you introduce us?", "{name}您好，很高兴能帮到您。如果有亲友想买、卖或租房，方便介绍我们认识吗？"],
    ["A note to forward", "Hi {name}, thanks for offering to share my contact. You can forward this: \"{me} from {agency} helped me with my property. CEA Reg. No. {cea}.\"", "{name}您好，谢谢您愿意推荐我。可以转发这段话：“{agency} 的 {me} 帮我处理过房产，CEA 注册号 {cea}。”"]] },
  { id: "ces", cat: "marketing", name: "Invite to the Consumer Empowerment Seminar (CES)", when: "When a PropNex CES date is confirmed.", v: [
    ["Invite", "Hi {name}, {intro}. PropNex is holding its Consumer Empowerment Seminar on {when} at {place}. Would you like me to reserve a seat for you?", "{name}您好，{intro}。博纳产业将于 {when} 在{place}举办消费者讲座（CES）。需要我帮您预留座位吗？"],
    ["Bring someone", "Hi {name}, there's a PropNex Consumer Empowerment Seminar on {when} at {place}. You're welcome to bring your spouse or a friend. Shall I reserve two seats?", "{name}您好，博纳产业消费者讲座（CES）在 {when}，地点{place}。欢迎带家人或朋友一起来，帮您留两个座位好吗？"]] },
  { id: "pws", cat: "marketing", name: "Invite to the Property Wealth System (PWS) workshop", when: "When a public PWS run is open for sign-up.", v: [
    ["Invite", "Hi {name}, {intro}. The next PropNex Property Wealth System workshop is on {when} at {place}. Would you like the details?", "{name}您好，{intro}。下一场博纳产业 PWS 工作坊在 {when}，地点{place}。需要我把详情发给您吗？"],
    ["Based on what you asked", "Hi {name}, you asked me about {topic} before. The PWS workshop on {when} covers planning your next property. Shall I sign you up?", "{name}您好，您之前问过我{topic}。{when} 的 PWS 工作坊会谈到房产规划，要帮您报名吗？"]] },
  { id: "eventremind", cat: "reply", name: "Event reminder (they registered)", when: "The day before a seminar, workshop or preview.", v: [
    ["Reminder", "Hi {name}, a reminder of {event} on {when} at {place}. See you there!", "{name}您好，提醒您 {event} 在 {when}，地点{place}。到时见！"],
    ["Still coming?", "Hi {name}, are you still able to make it for {event} on {when}? If not, I can release your seat or book you for the next one.", "{name}您好，{when} 的{event}您还能来吗？如果不能，我可以帮您取消或改下一场。"]] },
  { id: "afterevent", cat: "marketing", name: "After a seminar or preview", when: "One or two days after they attended.", v: [
    ["Apply it to you", "Hi {name}, thank you for coming to {event}. Would you like me to work out what it means for your own situation? {slot1} or {slot2} works for me.", "{name}您好，谢谢您参加{event}。要我帮您算算适合您的情况吗？我 {slot1} 或 {slot2} 有空。"],
    ["One takeaway", "Hi {name}, thanks for attending {event}. What was the one thing you found most useful?", "{name}您好，谢谢您参加{event}。您觉得哪一点最有帮助？"]] },
  { id: "launch", cat: "marketing", name: "New launch preview invite", when: "Preview dates are out and it matches what they want.", v: [
    ["Invite", "Hi {name}, {intro}. The preview for {listing} is on {when}. Would you like me to book you a showflat slot?", "{name}您好，{intro}。{listing}的预览在 {when}。需要我帮您预约示范单位吗？"],
    ["Matches your needs", "Hi {name}, {listing} fits what you told me: {recap}. I can take you through it on {slot1} or {slot2}. Interested?", "{name}您好，{listing}符合您之前说的：{recap}。我可以在 {slot1} 或 {slot2} 带您了解，有兴趣吗？"]] },
  { id: "quiet", cat: "marketing", name: "Re-engage a lead who went quiet", when: "30 to 90 days after you last spoke. One message only.", v: [
    ["Reason to write", "Hi {name}, it's been a while since we talked about {topic}. There's something new: {recap}. Want me to send you the details?", "{name}您好，我们之前聊过{topic}，已经有一段时间了。最近有新消息：{recap}。要我把详情发给您吗？"],
    ["Close the file?", "Hi {name}, I haven't heard from you on {topic}, so I'll stop following up for now. If things change, just message me.", "{name}您好，关于{topic}一直没有收到您的回复，我就先不打扰了。之后有需要，随时联系我。"]] },
  { id: "recfirst", cat: "recruit", name: "First message to a prospect agent", when: "You've just met, or were introduced.", v: [
    ["Coffee, no pitch", "Hi {name}, {me} from {agency} here. Good connecting with you. Would you like to grab a coffee and swap notes about the industry? {slot1} or {slot2}?", "{name}你好，我是 {agency} 的 {me}。很高兴认识你。有空一起喝杯咖啡，聊聊行业吗？{slot1} 或 {slot2}？"],
    ["Thinking of joining", "Hi {name}, {me} from {agency} here. I heard you're exploring real estate. I'm happy to share what the first year is really like. Free for a chat this week?", "{name}你好，我是 {agency} 的 {me}。听说你在考虑加入房产行业，我很乐意分享第一年的真实情况。这周有空聊聊吗？"]] },
  { id: "reccoffee", cat: "recruit", name: "Set a coffee chat", when: "They're open to talking.", v: [
    ["Two slots", "Hi {name}, shall we have that coffee? I'm free on {slot1} or {slot2}, near {place}. Which works?", "{name}你好，我们约个咖啡吧？我 {slot1} 或 {slot2} 有空，在{place}附近。哪个方便？"],
    ["Short Zoom", "Hi {name}, if meeting up is hard this week, we can do a 15-minute Zoom. {slot1}?", "{name}你好，如果这周不方便见面，我们可以 Zoom 15 分钟。{slot1} 可以吗？"]] },
  { id: "recafter", cat: "recruit", name: "After a coffee chat", when: "Same day.", v: [
    ["Thank you", "Hi {name}, thanks for the chat today. You mentioned {recap}. I'll {nextstep} and share it with you.", "{name}你好，谢谢今天的聊天。你提到{recap}。我会{nextstep}，然后跟你分享。"],
    ["Invite to a talk", "Hi {name}, good talking today. We have a career talk on {when} at {place}. Come and hear from the team. Shall I save you a seat?", "{name}你好，今天聊得很开心。我们 {when} 在{place}有职业分享会，来听听团队的经验吧，要帮你留位吗？"]] },
  { id: "rectalk", cat: "recruit", name: "Career talk reminder / follow-up", when: "The day before, or the day after.", v: [
    ["Reminder", "Hi {name}, see you at the career talk on {when} at {place}. Message me when you arrive and I'll come and get you.", "{name}你好，{when} 在{place}的职业分享会见。到了发信息给我，我去接你。"],
    ["Follow-up", "Hi {name}, thanks for coming to the career talk. What questions do you still have? I can meet on {slot1} or {slot2}.", "{name}你好，谢谢你来参加分享会。还有什么疑问吗？我 {slot1} 或 {slot2} 可以见面。"]] },
  { id: "recnext", cat: "recruit", name: "Next steps to join", when: "After the interview.", v: [
    ["What happens next", "Hi {name}, great talking to you. The next step is {nextstep}. I'll guide you through it. Any questions so far?", "{name}你好，很高兴和你聊。下一步是{nextstep}，我会一步一步带你。目前有什么问题吗？"],
    ["Exam and course", "Hi {name}, before you can practise you need to pass the RES exam and register with CEA. Would you like me to walk you through the timeline?", "{name}你好，执业之前需要通过 RES 考试并在 CEA 注册。需要我跟你说明一下时间安排吗？"]] },
  { id: "reclater", cat: "recruit", name: "Check back on a 'not now'", when: "A few months later.", v: [
    ["No pressure", "Hi {name}, how have you been? When we last spoke the timing wasn't right. Has anything changed? No pressure either way.", "{name}你好，最近好吗？上次聊的时候时机还不合适，现在有变化吗？没有压力的。"],
    ["Share something useful", "Hi {name}, I thought of you when I saw this: {recap}. How's everything on your side?", "{name}你好，看到这个就想到你：{recap}。你最近怎么样？"]] },
  { id: "welcome", cat: "recruit", name: "Welcome to the team", when: "The day they join.", v: [
    ["Welcome", "Welcome to the team, {name}! 🎉 Let's meet on {slot1} to plan your first 30 days.", "{name}，欢迎加入团队！🎉 我们 {slot1} 见面，一起计划你的头 30 天。"],
    ["First week", "Welcome, {name}! This week, just focus on {nextstep}. Call me any time you're stuck.", "{name}，欢迎！这个星期先专注于{nextstep}。遇到困难随时打给我。"]] },
  { id: "teamcheck", cat: "recruit", name: "Check in with a team member", when: "Weekly, or when someone has gone quiet.", v: [
    ["How's your week?", "Hi {name}, how's your week going? What's one thing I can help you with?", "{name}，这个星期怎么样？有什么我可以帮忙的吗？"],
    ["Good work", "Hi {name}, well done on {recap}! Keep going. 💪", "{name}，{recap}做得很好！继续加油 💪"]] }
];
