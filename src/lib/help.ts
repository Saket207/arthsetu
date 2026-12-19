/**
 * The text behind every "i" button. Written for someone who has never worked with AI:
 * short sentences, no jargon, and the technical word only where an engineer would need it.
 */
export type HelpText = {
  title: string;
  /** What is this? */
  what: string;
  /** Why should I care, or how do I use it? */
  why: string;
  example?: string;
};

const defineHelp = <K extends string>(topics: Record<K, HelpText>) => topics;

export const HELP = defineHelp({
  // --- basic words ---
  model: {
    title: "AI model",
    what: "The AI \"brain\" that reads your text and writes an answer. GPT, Claude and Gemini are families of AI models.",
    why: "Each model has its own price. A strong model can cost 50 times more than a small one, and many jobs don't need the strong one.",
  },
  provider: {
    title: "Provider",
    what: "The company that runs the AI model and sends you the bill. OpenAI, Anthropic and Google are providers.",
    why: "Moving to another provider can save money, but your engineers need a new account and a few tests first.",
  },
  request: {
    title: "Request",
    what: "One question sent to the AI and one answer back.",
    why: "You pay for every request, so this number has a big effect on your bill.",
    example: "One customer chat usually has about 4 requests, because the customer writes about 4 messages.",
  },
  token: {
    title: "Token",
    what: "A small piece of text. AI companies count text in tokens, not in words.",
    why: "You pay for each token you send and each token the AI writes back.",
    example: "100 tokens is about 75 words, or one short paragraph.",
  },

  // --- the form ---
  describe: {
    title: "Describe how you use AI",
    what: "Write how your company uses AI, the way you would explain it to a friend. Any language is fine.",
    why: "Our AI helper reads it and fills in the form below. It only copies what you wrote. Anything you didn't mention gets a normal value and is marked \"Our guess\".",
    example: "Our support chatbot uses GPT-4o and handles 2,000 chats a day.",
  },
  usageFile: {
    title: "Use your usage file",
    what: "OpenAI and Anthropic let you download a file that lists how much AI you used. It ends in .csv. We read it and fill in the form with your real numbers.",
    why: "In the console, open the Usage page, group it by model, and choose Export. Take the file with tokens, not the one with costs. Your file stays in your browser. We do not save it.",
    example: "Anthropic's file does not say how many times you used the AI, so we guess that part and mark it.",
  },
  checkNumbers: {
    title: "Check the numbers",
    what: "Each box is one job that AI does for you, like a chatbot or a tool that tags emails.",
    why: "Better numbers give a better report. Please check every value marked \"Our guess\" and fill in any empty box.",
  },
  jobName: {
    title: "Name of this job",
    what: "Any short name that helps you recognise this job in the report.",
    why: "It is only a label. It does not change the result.",
    example: "Support chatbot",
  },
  currentModel: {
    title: "AI model you use today",
    what: "The AI model that does this job now.",
    why: "We use its official price to work out what you pay today. Models marked \"older\" still work, but newer ones are often cheaper.",
    example: "If you don't know, ask the engineer who built it, or look at your AI provider's bill.",
  },
  taskType: {
    title: "Type of work",
    what: "What the AI does in this job.",
    why: "Some work is easy for AI, like sorting emails. Some is hard, like writing code. Easy work can use a cheaper model.",
    example: "\"Answering from documents\" means the AI searches your files first and then answers. Engineers call this RAG.",
  },
  quality: {
    title: "Quality you need",
    what: "How good the answers must be.",
    why: "We only suggest models that reach this level. If you ask for less, you can save more.",
    example: "Choose \"Top quality only\" for medical or legal work. \"Good quality is fine\" suits most jobs.",
  },
  requestsPerMonth: {
    title: "Times used in a month",
    what: "How many times the AI is asked something in one month.",
    why: "Twice as many requests means twice the bill.",
    example: "1,000 chats a day x 30 days x 4 messages = 120,000 a month.",
  },
  inputTokens: {
    title: "Text you send each time",
    what: "How much text the AI reads for one request, counted in tokens. It includes your fixed instructions and the question.",
    why: "You pay for all the text the AI reads, even when most of it is the same every time.",
    example: "2,000 tokens is about 1,500 words, or three pages.",
  },
  outputTokens: {
    title: "Text the AI writes back",
    what: "How long one answer is, counted in tokens.",
    why: "Text the AI writes usually costs about 5 times more than text it reads. Shorter answers save money.",
    example: "A normal chat reply is about 250 tokens. A single tag is about 20.",
  },
  repeatedText: {
    title: "Text that stays the same",
    what: "The part of your text that is exactly the same in every request, like your fixed instructions to the AI.",
    why: "AI companies give a big discount on repeated text. Engineers call this prompt caching.",
    example: "If 2,000 of your 2,600 tokens never change, write 77.",
  },
  canWait: {
    title: "Work that can wait a day",
    what: "The part of this job where nobody is waiting for the answer right now.",
    why: "Most AI companies charge half price if they can answer within 24 hours. Engineers call this batch processing.",
    example: "Tagging emails at night: 100. A live customer chat: 0.",
  },

  // --- the report: headline numbers ---
  todayBill: {
    title: "What you pay today",
    what: "Our estimate of your AI bill for one month, using the official prices and the numbers you gave.",
    why: "OpenAI, Google, DeepSeek and Groq give a discount on repeated text by themselves, so we already took that off. If your real bill is lower, your savings will be lower too.",
  },
  newBill: {
    title: "What you could pay",
    what: "Your bill for one month if you follow every suggestion in this report.",
    why: "The small bar shows how much of today's bill is left. A short bar is good.",
  },
  savings: {
    title: "What you save",
    what: "Today's bill minus the new bill.",
    why: "The yearly number is simply the monthly saving x 12. It is an estimate, not a promise.",
  },
  meterline: {
    title: "Meterline",
    what: "The company behind this free tool. It sells AI use in bulk, 20% below the normal price.",
    why: "We show this saving on its own. It is never mixed into the numbers above.",
  },

  // --- the report: charts ---
  chartSteps: {
    title: "How your bill gets smaller",
    what: "Read it from left to right. The first block is today's bill. Each coloured block is one change, and it takes a piece off the bill. The last block is what is left to pay.",
    why: "The biggest coloured block is the change to make first. We count each change only on the money left after the one before, so nothing is counted twice.",
  },
  waitingClock: {
    title: "The waiting clock",
    what: "It starts when the report is made. It counts the money you could have kept if you had made the changes on that day.",
    why: "It takes your monthly saving and shares it over 30 days. It is an estimate: it assumes that your use of AI stays the same, and it uses today's prices. When your team has made the changes, press the button and the clock stops. Anyone with the link can press it, and anyone can undo it.",
    example: "If you can save $3,000 a month, the clock grows by $100 every day.",
  },
  chartYear: {
    title: "Your next 12 months",
    what: "The red line is all the money you spend if you change nothing. The blue line is what you spend after the changes. The gold space between them is the money you keep.",
    why: "The gold space grows every month, so switching early saves more. We assume your use stays the same all year.",
  },
  chartBeforeAfter: {
    title: "Each job: today and after",
    what: "One row for each job. The striped bar is what it costs today. The blue bar is what it could cost.",
    why: "Look for a long striped bar with a short blue bar. That job is the best one to fix first.",
  },
  chartShare: {
    title: "Where your money goes",
    what: "The whole ring is your bill today. Each colour is one job. A bigger piece costs more.",
    why: "Start with the biggest piece. A small change there saves more than a big change in a small piece.",
  },
  chartReadWrite: {
    title: "Reading or writing?",
    what: "AI companies charge for text the AI reads and for text it writes. Blue is reading and orange is writing.",
    why: "Mostly blue? Send less text. Mostly orange? Ask for shorter answers.",
  },
  chartModels: {
    title: "One model for everything",
    what: "Each bar is your whole bill if one AI model did all your jobs. Blue models are good enough for every job. Grey models are too weak for some of them.",
    why: "It shows why one model for everything is rarely the best price. These bars do not include the other ways to save.",
  },
  chartBestJobs: {
    title: "Which job to fix first",
    what: "Each bar is one job. The number is the money you save if you change only that job.",
    why: "Start with the longest bar. Very short bars are not worth much of your time.",
  },
  chartWhatIf: {
    title: "What if your numbers change?",
    what: "Move a slider and the whole report is worked out again at once, with the same maths.",
    why: "It shows how safe the saving is. If you still save a lot with other numbers, switching is a good idea even if your numbers are a little wrong.",
  },
  chartProviders: {
    title: "Which AI company is cheapest for you?",
    what: "Each bar is your whole bill if one company did all your jobs. We use its cheapest models that are good enough. The names next to the company are those models.",
    why: "One company means one account and one bill. Compare the blue bars with the red bar to see if that is worth it for you. Grey means the company can't do every job.",
  },

  // --- the report: details ---
  ourPick: {
    title: "Our pick",
    what: "The cheapest AI model that reaches the quality you asked for.",
    why: "If \"+ 30% to a small model\" is written next to it, easy requests go to an even cheaper model. Engineers call this routing.",
  },
  beforeYouSwitch: {
    title: "Before you switch",
    what: "What your team needs to do or check to use this model.",
    why: "The same provider is the easiest change. A new provider needs a new account and more testing.",
  },
  emailReport: {
    title: "Get this report by email",
    what: "We send you the link to this page, so you don't lose it.",
    why: "Your email and company name never appear on the report that other people can open.",
  },
  shareReport: {
    title: "Share this report",
    what: "Anyone with the link can open this page. They don't need an account.",
    why: "They can see your jobs, numbers and savings. They can't see your email or company name.",
  },
});

export type HelpTopic = keyof typeof HELP;
